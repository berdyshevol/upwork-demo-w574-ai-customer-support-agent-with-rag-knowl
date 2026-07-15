import type { Chunk, Document } from "./types";

// Seeded knowledge base for the demo. Real support content — no lorem ipsum.
// OWNED BY FOUNDATION. Retrieval slices read `documents` and `chunksFromDocs`.

export const documents: Document[] = [
  {
    id: "refund-policy",
    title: "Refund Policy",
    type: "pdf",
    chunks: [
      "You can request a refund within 30 days of your purchase date. Items must be unused and in their original condition to qualify. Digital products are eligible for a refund only if they have not been downloaded or activated.",
      "To request a refund, open the Orders page in your account, select the order, and click \"Request refund\". Choose a reason from the list and submit. You will receive a confirmation email once the request is registered.",
      "Approved refunds are issued to your original payment method. Card refunds typically take 5–10 business days to appear on your statement, depending on your bank. Store-credit refunds are available immediately.",
      "Some items are non-refundable, including gift cards, personalized products, and clearance items marked \"final sale\". Shipping charges are not refunded unless the return is caused by our error.",
    ],
  },
  {
    id: "shipping",
    title: "Shipping",
    type: "pdf",
    chunks: [
      "Standard domestic shipping takes 3–5 business days and is free on orders over $50. Orders under $50 have a flat $4.99 shipping fee. Expedited 2-day shipping is available at checkout for $12.99.",
      "International shipping is available to most countries and takes 7–14 business days. Duties and import taxes are calculated at checkout and paid by the customer. Some remote regions may require additional transit time.",
      "Once your order ships, we email you a tracking number. You can also find live tracking under Orders in your account. If tracking has not updated for more than 5 business days, contact support so we can open a carrier investigation.",
    ],
  },
  {
    id: "account-login",
    title: "Account & Login",
    type: "docx",
    chunks: [
      "To reset a forgotten password, click \"Forgot password\" on the login screen and enter your email. We send a reset link that stays valid for 60 minutes. If it expires, simply request a new one.",
      "After five failed login attempts your account is temporarily locked for 15 minutes to protect it. If you are still locked out after waiting, reset your password or contact support to verify your identity.",
      "You can enable two-factor authentication (2FA) under Security settings using an authenticator app. To change the email address on your account, verify your current password, enter the new email, and confirm it from the verification link we send.",
    ],
  },
  {
    id: "billing",
    title: "Billing",
    type: "pdf",
    chunks: [
      "We accept Visa, Mastercard, American Express, Apple Pay, and Google Pay. You can add or remove payment methods at any time under Billing settings. Your default card is used for all future charges.",
      "Every invoice is available as a downloadable PDF under Billing > Invoices. Invoices include your billing address, line items, applicable tax, and the last four digits of the card charged.",
      "If a payment fails, we retry the charge automatically over the next 3 days and email you each time. To fix a failed payment immediately, update your card under Billing settings and click \"Retry payment\".",
      "You can upgrade, downgrade, or cancel a subscription at any time under Billing. Upgrades take effect immediately with a prorated charge; downgrades and cancellations take effect at the end of the current billing period.",
    ],
  },
  {
    id: "returns",
    title: "Returns",
    type: "docx",
    chunks: [
      "To start a return, open the order under Orders and click \"Return item\". Select the items and a reason, then print the prepaid return label we generate. Drop the package at any partner carrier location.",
      "Returned items must be unworn, unwashed, and include all original tags and packaging. Returns that arrive damaged or incomplete may be rejected or subject to a restocking fee of up to 15%.",
      "Once we receive and inspect your return, we process it within 3 business days. Choose a refund to your original payment method or a free exchange for a different size or color at the time you create the return.",
    ],
  },
];

/** Flattened retrieval units across all documents. Chunk id = `${docId}#${index}`. */
export const chunksFromDocs: Chunk[] = documents.flatMap((doc) =>
  doc.chunks.map((text, i) => ({
    id: `${doc.id}#${i}`,
    text,
    title: doc.title,
  })),
);
