import type { Metadata } from "next";
import { legal } from "@/content/legal";
import { Field, LegalPage } from "@/components/legal/Legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the ORVYN website processes personal data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This page explains which personal data is processed when you visit this website or contact us, and what rights you have."
    >
      <p>
        Last updated: <Field value={legal.lastUpdated} label="date" />
      </p>

      <h2>1. Controller</h2>
      <address>
        <Field value={legal.companyName} label="registered company name" />
        <br />
        <Field value={legal.street} label="street and number" />, <Field value={legal.postalCodeCity} label="postal code and city" />
        <br />
        Email: <Field value={legal.email} label="privacy contact email" />
      </address>
      <p>
        <Field value={null} label="data protection officer contact, if one is appointed (Art. 37 GDPR / § 38 BDSG)" />
      </p>

      <h2>2. Hosting and server logs</h2>
      <p>
        This website is hosted by <Field value={legal.hostingProvider} label="hosting provider name and address" />. When
        you visit the site, the hosting provider automatically processes technical data such as your IP address, date
        and time of the request, requested page, browser type and operating system. This is necessary to deliver the
        website securely and reliably (legal basis: Art. 6(1)(f) GDPR, legitimate interest in a secure, functioning
        website).
      </p>
      <p>
        <Field value={null} label="log retention period, data processing agreement and third-country transfer safeguards for the hosting provider" />
      </p>

      <h2>3. Contact form</h2>
      <p>
        If you send us an enquiry via the contact form, we process the details you provide: name, business email,
        project description and — if you choose to provide them — company, budget range, timeline and type of service.
        We use this data only to answer your enquiry and, where applicable, to prepare a proposal (legal basis: Art.
        6(1)(b) GDPR for pre-contractual steps and Art. 6(1)(f) GDPR for answering general business enquiries).
      </p>
      <p>
        To protect the form against abuse, your IP address is processed briefly in server memory for rate limiting and
        is not stored permanently.
      </p>
      <p>
        Enquiries are delivered to our inbox by the email service <Field value={legal.emailProvider} label="email provider name and address (e.g. Resend)" />.
      </p>
      <p>
        <Field value={null} label="retention period for enquiries, data processing agreement and third-country transfer safeguards for the email provider" />
      </p>

      <h2>4. Cookies, fonts and analytics</h2>
      <p>
        This website does not use cookies, tracking or analytics tools. Fonts are served from our own server; no
        connection to third-party font services is made. If analytics or other non-essential technologies are added
        in the future, this policy will be updated and consent obtained where required.
      </p>

      <h2>5. Your rights</h2>
      <p>Under the GDPR you have the right to:</p>
      <ul>
        <li>access the personal data we hold about you (Art. 15),</li>
        <li>rectification of inaccurate data (Art. 16),</li>
        <li>erasure (Art. 17) and restriction of processing (Art. 18),</li>
        <li>data portability (Art. 20),</li>
        <li>object to processing based on legitimate interests (Art. 21),</li>
        <li>lodge a complaint with a data protection supervisory authority (Art. 77).</li>
      </ul>
      <p>
        Competent supervisory authority: <Field value={null} label="supervisory authority for the company’s registered seat" />
      </p>

      <h2>6. Changes</h2>
      <p>We may update this policy when the website or legal requirements change. The current version is always available on this page.</p>
    </LegalPage>
  );
}
