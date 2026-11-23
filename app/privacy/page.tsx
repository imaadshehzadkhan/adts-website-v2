import type { Metadata } from "next";
import Link from "next/link";
import FloatingNav from "@/components/navigation/FloatingNav";
import SiteFooter from "@/components/footer/SiteFooter";
import PrivacySettingsButton from "@/components/privacy/PrivacySettingsButton";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Notice — ADTS Technologies",
  description: "What ADTS Technologies collects on this website, why, how long we keep it, and the choices you have.",
};

export default function PrivacyPage() {
  return (
    <>
      <FloatingNav />
      <main className="pv">
        <article className="pv-in">
          <p className="kicker"><i />Privacy<i /></p>
          <h1>Privacy notice</h1>
          <p className="pv-lead">
            We keep this simple: we only collect what helps us reply to you and improve this website, and you can turn anonymous
            analytics off at any time. Last updated November 2026.
          </p>

          <h2>1. When you send us an enquiry</h2>
          <p>
            If you use the contact form or the ADTS Assistant to send an enquiry, we store what you entered — your name, email and/or phone
            number, organisation, what you&rsquo;re interested in and your message — so our team can reply and follow up. You confirm this with
            the checkbox on the form. Nothing you type into a form is saved until you press send.
          </p>
          <p>We keep enquiries for as long as we need them to work with you, then delete them. You can ask us to delete yours at any time.</p>

          <h2>2. Anonymous analytics (you can turn it off)</h2>
          <p>Unless you turn it off, we record an anonymous journey through the site so we can see what helps visitors:</p>
          <ul>
            <li>pages viewed, and clicks on buttons and links (for example &ldquo;Book a consultation&rdquo;);</li>
            <li>services you select, and whether an enquiry form was opened, started, left unfinished or sent — <b>never what you typed into it</b>;</li>
            <li>questions asked to the ADTS Assistant — only if you choose &ldquo;Keep analytics on&rdquo; in Privacy settings — so we can improve its answers;</li>
            <li>the website that referred you, campaign tags in the link, and your device type, browser and operating system.</li>
          </ul>
          <p>
            This uses a random ID stored in your browser (<code>localStorage</code>); it doesn&rsquo;t contain your name, email or IP address,
            and we can&rsquo;t use it to identify you. If you later send an enquiry, it is linked to the anonymous journey that led to it.
            We don&rsquo;t use third-party analytics, advertising trackers or cookies for this. Analytics data is deleted after about 13 months.
          </p>
          <p>
            If you choose &ldquo;Turn off&rdquo;, or your browser sends a Global Privacy Control signal, nothing is recorded and the random
            IDs are removed. You can change your choice at any time:
          </p>
          <p><PrivacySettingsButton /></p>

          <h2>3. Security and abuse prevention</h2>
          <p>
            To protect the site from spam and attacks, our server briefly uses a one-way, daily-changing code derived from your IP address to
            limit how often forms can be sent. The address itself is not stored.
          </p>

          <h2>4. Who sees your data</h2>
          <p>
            Only the ADTS team, through a password-protected dashboard. The website and database are hosted with our hosting provider. We
            don&rsquo;t sell your data or share it with advertisers. If you contact us on WhatsApp, WhatsApp&rsquo;s own privacy policy applies to
            that conversation.
          </p>

          <h2>5. Your rights</h2>
          <p>
            You can ask us what we hold about you, ask us to correct it or delete it, or withdraw your consent. Email{" "}
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
          </p>

          <p className="pv-back"><Link href="/contact/" className="wk-link">Contact us</Link></p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
