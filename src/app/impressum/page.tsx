import type { Metadata } from "next";
import { legal } from "@/content/legal";
import { Field, LegalPage } from "@/components/legal/Legal";

export const metadata: Metadata = {
  title: "Legal Notice / Impressum",
  description: "Legal notice (Impressum) for the ORVYN website.",
  alternates: { canonical: "/impressum" },
};

export default function ImpressumPage() {
  return (
    <LegalPage title="Legal Notice / Impressum" intro="Information pursuant to § 5 DDG (Digitale-Dienste-Gesetz).">
      <h2>Service provider</h2>
      <address>
        <Field value={legal.companyName} label="registered company name and legal form" />
        <br />
        <Field value={legal.street} label="street and number" />
        <br />
        <Field value={legal.postalCodeCity} label="postal code and city" />
        <br />
        <Field value={legal.country} label="country" />
      </address>

      <h2>Represented by</h2>
      <p>
        <Field value={legal.representative} label="managing director(s) / authorised representative" />
      </p>

      <h2>Contact</h2>
      <p>
        Email: <Field value={legal.email} label="contact email address" />
        <br />
        Phone: <Field value={legal.phone} label="phone number" />
      </p>

      <h2>Commercial register</h2>
      <p>
        Register court: <Field value={legal.registerCourt} label="register court" />
        <br />
        Register number: <Field value={legal.registerNumber} label="register number" />
      </p>

      <h2>VAT identification number</h2>
      <p>
        VAT ID pursuant to § 27a UStG: <Field value={legal.vatId} label="VAT ID" />
      </p>

      <h2>Responsible for content pursuant to § 18 (2) MStV</h2>
      <p>
        <Field value={legal.contentResponsible} label="name and address of responsible person" />
      </p>

      <h2>EU dispute resolution</h2>
      <p>
        <Field
          value={null}
          label="statement on consumer dispute resolution (VSBG) — confirm with legal counsel whether required for a B2B-only service"
        />
      </p>
    </LegalPage>
  );
}
