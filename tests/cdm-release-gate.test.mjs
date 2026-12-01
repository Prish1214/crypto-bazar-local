import assert from "node:assert/strict";
import { canConfirmCdmBankCredit, isCdmReleaseReady } from "../src/lib/cdm.ts";

const recordedReceipt = {
  payment_method: "cdm",
  cdm_receipt_url: "receipt-image-url",
  cdm_receipt_uploaded_at: "2026-11-25T04:13:00.000Z",
  cdm_verified_at: "2026-11-25T04:20:00.000Z",
};

assert.equal(
  isCdmReleaseReady({ ...recordedReceipt, cdm_receipt_url: null }),
  false,
  "CDM release requires a saved receipt",
);
assert.equal(
  isCdmReleaseReady({ ...recordedReceipt, cdm_receipt_uploaded_at: null }),
  false,
  "CDM release requires the receipt upload timestamp",
);
assert.equal(
  isCdmReleaseReady({ ...recordedReceipt, cdm_verified_at: null }),
  false,
  "CDM release requires seller confirmation of bank credit",
);
assert.equal(isCdmReleaseReady(recordedReceipt), true);
assert.equal(isCdmReleaseReady({ payment_method: "cash" }), true);

const pendingSellerConfirmation = {
  payment_method: "cdm",
  seller_id: "seller-user-id",
  status: "cash_sent",
  cdm_receipt_url: "receipt-image-url",
  cdm_receipt_uploaded_at: "2026-11-25T04:13:00.000Z",
  cdm_verified_at: null,
};

assert.equal(
  canConfirmCdmBankCredit(pendingSellerConfirmation, "seller-user-id"),
  true,
  "only the seller can confirm a saved CDM receipt in the awaiting-verification state",
);
assert.equal(
  canConfirmCdmBankCredit(pendingSellerConfirmation, "buyer-user-id"),
  false,
  "the buyer cannot submit the seller's bank-credit confirmation",
);
assert.equal(
  canConfirmCdmBankCredit({ ...pendingSellerConfirmation, cdm_receipt_url: null }, "seller-user-id"),
  false,
  "seller confirmation requires a saved deposit receipt",
);
assert.equal(
  canConfirmCdmBankCredit({ ...pendingSellerConfirmation, status: "disputed" }, "seller-user-id"),
  false,
  "disputed CDM deals remain frozen",
);
assert.equal(
  canConfirmCdmBankCredit({ ...pendingSellerConfirmation, cdm_verified_at: "2026-11-25T04:20:00.000Z" }, "seller-user-id"),
  false,
  "a saved seller confirmation cannot be overwritten through the confirmation step",
);