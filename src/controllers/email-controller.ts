import { getTransporter } from "#services/email-service.js";
import { validateEnvelope } from "#utils/email-utils.js";
import { response, type Request, type Response } from "express";

export const handleEmail = async (req: Request, res: Response) => {
  const { envelope } = req.body;

  const details = validateEnvelope(envelope);

  const transporter = getTransporter();

  const email = await transporter.emails.send(details);

  return res.json({
    email,
  });
};
