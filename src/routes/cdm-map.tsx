import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Landmark, MapPin, ShieldCheck } from "lucide-react";
import { PageShell, RequireAuth } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";

const description =
  "The integrated KryptoBazar CDM map is coming soon. Find a nearby machine yourself for CDM deposits; no unverified locations are shown.";

export const Route = createFileRoute("/cdm-map")({
  head: () => ({
    meta: [
      { title: "CDM Map — KryptoBazar" },
      { name: "description", content: description },
      { property: "og:title", content: "CDM Map — KryptoBazar" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <CdmMapPage />
    </RequireAuth>
  ),
});

function CdmMapPage() {
  return (
    <PageShell>
      <main className="mx-auto max-w-2xl space-y-5 pb-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-primary">KryptoBazar CDM</p>
            <h1 className="font-display text-xl font-bold">Integrated map coming soon</h1>
          </div>
        </div>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h2 className="font-semibold">Find a nearby machine yourself</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                The verified CDM directory is not connected yet, so this page does not show machine pins. If your deal uses CDM, use your bank’s locator or another trusted source to find a machine that accepts cash deposits to the seller’s bank.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-display font-semibold">CDM deposit steps</h2>
          <ol className="mt-3 space-y-3 text-sm">
            <li className="flex gap-3"><span className="font-mono text-primary">01</span><span>Check the seller’s bank details and instructions in the Deal Room.</span></li>
            <li className="flex gap-3"><span className="font-mono text-primary">02</span><span>Find a nearby machine that accepts deposits to that bank.</span></li>
            <li className="flex gap-3"><span className="font-mono text-primary">03</span><span>Deposit the exact INR amount shown in the Deal Room and upload the receipt.</span></li>
            <li className="flex gap-3"><span className="font-mono text-primary">04</span><span>The seller must independently confirm the actual bank credit before releasing USDT.</span></li>
          </ol>
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-warning-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>A receipt image alone does not prove payment. Escrow must stay locked until the seller confirms the bank credit.</p>
          </div>
        </section>

        <Link to="/marketplace">
          <Button variant="outline" className="w-full">
            <ArrowLeft className="h-4 w-4" /> Back to marketplace
          </Button>
        </Link>
      </main>
    </PageShell>
  );
}