import type { Metadata } from "next";
import Link from "next/link";
import { whatsappLink } from "@/content/site";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach Gitanjali Dance Academy in Chennai by phone or WhatsApp for lessons, payments and refunds.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const { academy } = await getSiteData();
  return (
    <>
      <h1>Contact Us</h1>
      <p>Call or message Geeta at {academy.name} about classes, bookings, payments or privacy requests.</p>
      <h2>Phone and WhatsApp</h2>
      <p><a href={academy.phoneHref}>Call {academy.phoneDisplay}</a></p>
      <p><a href={whatsappLink("Hi Geeta, I have a question about Gitanjali Dance Academy.", academy.whatsappNumber)}>Message Geeta on WhatsApp</a></p>
      <h2>Where we teach</h2>
      <p>We are based in {academy.city}, Tamil Nadu, India. Geeta visits children at home by appointment and teaches live online. There is no walk-in studio.</p>
      <h2>Payment or refund help</h2>
      <p>Share the booking name, transaction date, amount and payment reference. Never share passwords, card security codes, OTPs or UPI PINs.</p>
      <p><Link href="/refund-policy">Read the cancellation and refund policy</Link></p>
    </>
  );
}
