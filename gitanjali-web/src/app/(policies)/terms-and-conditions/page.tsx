import type { Metadata } from "next";
import Link from "next/link";
import { getSiteData } from "@/lib/site-data";
import { rupees } from "@/content/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms for booking classes, paying fees and receiving dance and choreography services.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default async function Terms() {
  const { academy } = await getSiteData();
  return (
    <>
      <h1>Terms &amp; Conditions</h1>
      <p>These terms apply when you book classes or choreography with {academy.name}, based in {academy.city}, India. A parent or guardian should book and pay on behalf of a student under 18.</p>
      <h2>Trials and enrolment</h2>
      <p>Your first trial class is free. Choose a programme, age group and preferred time. Geeta will contact you by phone or WhatsApp within one working day to arrange a suitable slot. Your class starts on the date you agree with Geeta.</p>
      <h2>Fees and payment</h2>
      <p>Prices are in Indian rupees. Enrolment includes a one-time admission fee of {rupees(academy.admissionFee)} and the first month’s fee for your selected programme and class format. Further class fees are payable monthly. Check the <Link href="/classical#fees">classical fees</Link> or <Link href="/freestyle#prices">freestyle prices</Link> before paying.</p>
      <p>Online payments may be processed through Razorpay. Keep your payment reference. If a payment is debited without confirmation, <Link href="/contact">contact us</Link> before retrying.</p>
      <h2>Service delivery</h2>
      <p>Geeta teaches children at home in eligible areas of {academy.city}. Live online lessons are available for all ages through Google Meet or WhatsApp video. Confirm your address or video call details before the lesson. For online classes, have a working camera, an internet connection and room to move safely.</p>
      <p>All bookings are for services. We do not ship physical goods, so shipping and product returns do not apply.</p>
      <h2>Choreography</h2>
      <p>A <Link href="/choreography#plan">choreography enquiry</Link> is free. Before payment, we agree in writing on the work, rehearsal arrangements, delivery schedule, price, deposit, cancellation terms and refunds for your event.</p>
      <h2>Cancellations and privacy</h2>
      <p>Admission and class fees are non-refundable if you change your mind after payment. See <Link href="/refund-policy">Cancellations &amp; Refunds</Link> for exceptions and timelines. Our <Link href="/privacy-policy">Privacy Policy</Link> explains how we handle your information.</p>
    </>
  );
}
