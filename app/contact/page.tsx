import type { Metadata } from "next";
import FloatingNav from "@/components/navigation/FloatingNav";
import ContactPage from "@/components/contact/ContactPage";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Contact — ADTS Technologies",
  description: "Talk to ADTS Technologies about a website, app, software, ERP or social media for your school, business or NGO. Email info@adtstechnologies.com.",
};

export default function Contact() {
  return (
    <>
      <FloatingNav />
      <ContactPage />
      <SiteFooter />
    </>
  );
}
