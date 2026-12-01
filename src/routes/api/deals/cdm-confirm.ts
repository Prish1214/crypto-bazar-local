import { createFileRoute } from "@tanstack/react-router";
import { withCorsHandlers } from "@/lib/cors.server";
import { canConfirmCdmBankCredit } from "@/lib/cdm";
import { admin, userFromRequest } from "@/lib/supabase.server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/api/deals/cdm-confirm")({
  server: {
    handlers: withCorsHandlers({
      POST: async ({ request }) => {
        const auth = await userFromRequest(request);
        if (!auth) return Response.json({ error: "Session expired. Sign in again." }, { status: 401 });

        const body = await request.json().catch(() => ({})) as { deal_id?: unknown };
        const dealId = typeof body.deal_id === "string" ? body.deal_id.trim() : "";
        if (!UUID_PATTERN.test(dealId)) {
          return Response.json({ error: "A valid deal is required." }, { status: 400 });
        }

        const sb = admin();
        const { data: deal, error: dealError } = await sb
          .from("deals")
          .select("id, seller_id, payment_method, status, cdm_receipt_url, cdm_receipt_uploaded_at, cdm_verified_at")
          .eq("id", dealId)
          .maybeSingle();
        if (dealError || !deal) {
          return Response.json({ error: "Deal not found." }, { status: 404 });
        }
        if (deal.seller_id !== auth.user.id) {
          return Response.json({ error: "Only the seller can confirm this bank credit." }, { status: 403 });
        }
        if (deal.payment_method !== "cdm") {
          return Response.json({ error: "This deal does not use a CDM deposit." }, { status: 409 });
        }
        if (deal.status === "disputed" || deal.status === "cancelled" || deal.status === "completed") {
          return Response.json({ error: "This deal is frozen or already complete." }, { status: 409 });
        }
        if (deal.status !== "cash_sent" || !deal.cdm_receipt_url || !deal.cdm_receipt_uploaded_at) {
          return Response.json({ error: "A saved deposit receipt is required before confirming bank credit." }, { status: 409 });
        }
        if (deal.cdm_verified_at) {
          return Response.json({ ok: true, confirmed_at: deal.cdm_verified_at });
        }
        if (!canConfirmCdmBankCredit(deal, auth.user.id)) {
          return Response.json({ error: "Bank credit confirmation is not available for this deal state." }, { status: 409 });
        }

        const confirmedAt = new Date().toISOString();
        const { data: updated, error: updateError } = await sb
          .from("deals")
          .update({ cdm_verified_at: confirmedAt, updated_at: confirmedAt })
          .eq("id", dealId)
          .eq("seller_id", auth.user.id)
          .eq("payment_method", "cdm")
          .eq("status", "cash_sent")
          .is("cdm_verified_at", null)
          .not("cdm_receipt_url", "is", null)
          .not("cdm_receipt_uploaded_at", "is", null)
          .select("cdm_verified_at")
          .maybeSingle();

        if (updateError) {
          console.error("[deals/cdm-confirm] confirmation write failed", updateError);
          return Response.json({ error: "Could not save the bank credit confirmation." }, { status: 500 });
        }
        if (!updated?.cdm_verified_at) {
          return Response.json({ error: "The deal changed before confirmation could be saved. Refresh and try again." }, { status: 409 });
        }

        return Response.json({ ok: true, confirmed_at: updated.cdm_verified_at });
      },
    }),
  },
});