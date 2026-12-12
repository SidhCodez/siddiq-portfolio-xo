import certificationsData from "../../content/certifications.json";

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  program: string;
  /** Displayed as-is: a full date is fine, so is "2026". */
  issuedOn: string;
  grade?: string;
  credentialId?: string;
  description: string;
  /** http(s) URL or a site path such as /certificates/file.jpg. */
  image: string;
  verifyUrl?: string;
  order: number;
}

/**
 * Content lives in content/certifications.json so the hidden admin panel can
 * publish through Git. Importing the JSON keeps /certifications static.
 */
export const ALL_CERTIFICATIONS: Certification[] =
  certificationsData as Certification[];

export const CERTIFICATIONS_BY_ORDER = [...ALL_CERTIFICATIONS].sort(
  (a, b) => a.order - b.order
);
