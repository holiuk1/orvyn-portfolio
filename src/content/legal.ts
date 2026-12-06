/**
 * Company details for the Impressum and Privacy Policy.
 * Every `null` renders as a clearly marked placeholder on the legal pages.
 * Fill these in and have both pages reviewed by a qualified lawyer before launch.
 */
export const legal = {
  companyName: null as string | null, // registered legal name incl. legal form, e.g. "… GmbH"
  representative: null as string | null, // managing director(s) / authorised representative
  street: null as string | null,
  postalCodeCity: null as string | null,
  country: null as string | null,
  email: null as string | null,
  phone: null as string | null,
  registerCourt: null as string | null, // e.g. "Amtsgericht …"
  registerNumber: null as string | null, // e.g. "HRB …"
  vatId: null as string | null, // USt-IdNr. per § 27a UStG
  contentResponsible: null as string | null, // person responsible per § 18 Abs. 2 MStV
  hostingProvider: null as string | null, // e.g. hosting company name and address
  emailProvider: null as string | null, // contact form delivery provider and address
  lastUpdated: null as string | null,
};

export const legalIsComplete = Object.values(legal).every((v) => v !== null);
