import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cancellations & Refunds",
  description: "When class and choreography payments are refundable, how to request a refund and when to expect it.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicy() {
  return (
    <>
      <h1>Cancellations &amp; Refunds</h1>
      <p>Your first trial class is free. If you cannot attend, please <Link href="/contact">let Geeta know</Link> so she can release the slot.</p>
      <h2>If you decide to stop</h2>
      <p>Once you pay, we do not refund the admission fee or monthly class fee for a change of mind, even before the first paid class. After lessons begin, there is no refund for the current month if you withdraw. To stop before the next month, contact us before it begins.</p>
      <h2>If Geeta cannot deliver a class</h2>
      <p>You can choose to reschedule or receive a refund for the classes Geeta cannot provide. If the academy cannot start your paid lessons, the refund includes the admission fee and all undelivered classes.</p>
      <h2>Event choreography</h2>
      <p>Each event has a written quote. We agree on deposits, cancellations and refund conditions with you before payment. Refer to your quote when requesting a cancellation.</p>
      <h2>How to request a refund</h2>
      <p><Link href="/contact">Call or WhatsApp the academy</Link> with the booking name, payment reference, payment date, amount and reason for your request. If you suspect a duplicate charge, include both transaction references. Never share an OTP or PIN.</p>
      <h2>When to expect the money</h2>
      <p>We review complete requests and initiate eligible refunds within seven working days of receiving the necessary details. We will let you know the outcome by phone or WhatsApp.</p>
      <p>For a standard Razorpay refund, the money goes back to the original payment method. After we initiate it, Razorpay typically takes 3–5 working days to process it. Your bank may take another 5–7 working days to credit it. Timing varies by bank and payment method. See <a href="https://razorpay.com/docs/payments/refunds/normal/">Razorpay’s refund guide</a>.</p>
      <p>These terms do not limit any rights you have under applicable law.</p>
    </>
  );
}
