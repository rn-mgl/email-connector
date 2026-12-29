import { getTransportConfig } from "#src/utils/email-utils.ts";
import { Resend } from "resend";

let transporter: Resend | null = null;

export const getTransporter = () => {
  if (!transporter) {
    const config = getTransportConfig();
    transporter = new Resend(config.RESEND_API_KEY);
  }

  return transporter;
};
