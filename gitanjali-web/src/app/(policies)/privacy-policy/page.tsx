import type { Metadata } from "next";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Gitanjali Dance Academy handles enquiries, student records and payments.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicy() {
  const { academy } = await getSiteData();
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>This policy explains how {academy.name} uses information when you enquire about a class, enrol, pay fees or request choreography.</p>
      <h2>Enquiries and class records</h2>
      <p>When you submit the WhatsApp form, we save your name, mobile number and enquiry for follow-up before opening WhatsApp. We receive the enquiry even if you decide not to send the WhatsApp message.</p>
      <p>We use your name, phone number, age group, class preferences, preferred times and area to reply and arrange lessons. For choreography, we also use the event type, date, venue, group size and notes you share to prepare a quote and plan rehearsals.</p>
      <p>For enrolled students, records may include a date of birth, guardian details, joining date, attendance, class notes and fee history. We use these to teach and schedule classes, manage payments and answer questions about your account.</p>
      <h2>Children’s information</h2>
      <p>A parent or guardian should handle bookings and payments for anyone under 18. Please use the adult’s contact details and share only what we need to arrange the child’s classes.</p>
      <h2>Payments and communication</h2>
      <p>Razorpay processes online checkout payments. We exchange order and contact details with Razorpay and use payment references, amounts and status to verify transactions and resolve payment issues. Enter payment credentials only in the secure checkout.</p>
      <p>If you contact us on WhatsApp or attend a class on Google Meet or WhatsApp, those providers process information under their own privacy policies. You can review the policies of <a href="https://razorpay.com/privacy/">Razorpay</a>, <a href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp</a> and <a href="https://policies.google.com/privacy">Google</a>.</p>
      <h2>Website activity</h2>
      <p>When you follow a campaign link, we may save its source, medium and campaign name in your browser tab’s session storage and include them with your enquiry. We also count taps on phone and WhatsApp links by page and dance style to understand how visitors reach us.</p>
      <h2>Questions and requests</h2>
      <p>To ask about your information or request access, correction or deletion for yourself or your child, call <a href={academy.phoneHref}>{academy.phoneDisplay}</a>. Some records may need to be kept for accounting, legal obligations or unresolved payments.</p>
    </>
  );
}
