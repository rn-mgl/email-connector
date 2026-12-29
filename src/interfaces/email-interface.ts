export interface TransportConfig {
  RESEND_API_KEY: string;
}

export interface EnvelopeContent {
  to: string[];
  from: string;
  subject: string;
  html: string;
}
