import AppError from "#errors/AppError.js";
import type {
  EnvelopeContent,
  TransportConfig,
} from "#interfaces/email-interface.js";

export const getTransportConfig = (): TransportConfig => {
  const RESEND_API_KEY = process.env.RESEND_API_KEY;

  if (!RESEND_API_KEY) {
    throw new AppError(
      "Missing required email configuration. Please check your environment variables: RESEND_API_KEY",
    );
  }

  return {
    RESEND_API_KEY,
  };
};

export const validateEnvelope = (envelope: unknown): EnvelopeContent => {
  if (typeof envelope !== "object" || envelope === null) {
    throw new AppError(
      `Invalid envelope type. Required is object ${typeof envelope} given.`,
    );
  }

  if (
    !("to" in envelope) ||
    !("subject" in envelope) ||
    !("source" in envelope) ||
    !("html" in envelope)
  ) {
    throw new AppError(
      `Invalid parameters given. Ensure 'to', 'source', 'subject', 'html' are set.`,
    );
  }

  const to = envelope?.to;
  const source = envelope?.source;
  const subject = envelope?.subject;
  const html = envelope?.html;

  const recipients: unknown[] = (Array.isArray(to) ? to : [to]).filter(
    (recipient) =>
      typeof recipient === "string" ? recipient.trim() : recipient,
  );

  if (
    recipients.length === 0 ||
    !recipients.every((recipient) => typeof recipient === "string")
  ) {
    throw new AppError(
      `Invalid parameters given. Ensure 'to' is a string or an array of strings.`,
    );
  }

  if (typeof subject !== "string") {
    throw new AppError(
      `Invalid parameters given. Ensure 'subject' is a string.`,
    );
  }

  if (typeof html !== "string") {
    throw new AppError(`Invalid parameters given. Ensure 'html' is a string.`);
  }

  if (typeof source !== "string") {
    throw new AppError(
      `Invalid parameters given. Ensure 'source' is a string.`,
    );
  }

  const sources = process.env.ALLOWED_SOURCES?.split(",");

  if (!sources?.includes(source)) {
    throw new AppError(`Invalid source given.`);
  }

  return {
    to: recipients,
    subject,
    html,
    from: String(process.env.FROM),
  };
};
