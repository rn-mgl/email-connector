// src/app.ts
import "dotenv/config";
import express2 from "express";
import cors from "cors";
import helmet from "helmet";

// src/errors/AppError.ts
var AppError = class extends Error {
  constructor(message) {
    super(message);
  }
};
var AppError_default = AppError;

// src/utils/email-utils.ts
var getTransportConfig = () => {
  const host = process.env.SMTP_HOST;
  const port2 = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !port2 || !user || !pass) {
    throw new AppError_default(
      "Missing required email configuration. Please check your environment variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS"
    );
  }
  return {
    host,
    port: parseInt(port2),
    secure: true,
    auth: {
      user,
      pass
    }
  };
};
var validateEnvelope = (envelope) => {
  if (typeof envelope !== "object" || envelope === null) {
    throw new AppError_default(
      `Invalid envelope type. Required is object ${typeof envelope} given.`
    );
  }
  if (!("to" in envelope) || !("subject" in envelope) || !("source" in envelope) || !("html" in envelope)) {
    throw new AppError_default(
      `Invalid parameters given. Ensure 'to', 'source', 'subject', 'html' are set.`
    );
  }
  const to = envelope?.to;
  const source = envelope?.source;
  const subject = envelope?.subject;
  const html = envelope?.html;
  if (typeof to !== "string" || Array.isArray(to) && to.every((recipient) => typeof recipient === "string")) {
    throw new AppError_default(
      `Invalid parameters given. Ensure 'to' is a string or an array of strings.`
    );
  }
  if (typeof subject !== "string") {
    throw new AppError_default(
      `Invalid parameters given. Ensure 'subject' is a string.`
    );
  }
  if (typeof html !== "string") {
    throw new AppError_default(`Invalid parameters given. Ensure 'html' is a string.`);
  }
  if (typeof source !== "string") {
    throw new AppError_default(
      `Invalid parameters given. Ensure 'source' is a string.`
    );
  }
  const sources = process.env.ALLOWED_SOURCES?.split(",");
  if (!sources?.includes(source)) {
    throw new AppError_default(`Invalid source given.`);
  }
  return {
    to,
    subject,
    html,
    from: "no-reply@rltn.space"
  };
};

// src/services/email-service.ts
import nodemailer from "nodemailer";
var transporter = null;
var getTransporter = () => {
  if (!transporter) {
    const emailConfig = getTransportConfig();
    transporter = nodemailer.createTransport(emailConfig);
  }
  return transporter;
};

// src/controllers/email-controller.ts
var handleEmail = async (req, res) => {
  const { envelope } = req.body;
  const details = validateEnvelope(envelope);
  const transporter2 = getTransporter();
  const email = await transporter2.sendMail(details);
  return res.json({
    response: email.response,
    accepted: email.accepted,
    rejected: email.rejected
  });
};

// src/routers/email-router.ts
import express from "express";
var router = express.Router();
router.get("/", (req, res) => {
  res.json({ message: "test" });
});
router.post("/", handleEmail);
var email_router_default = router;

// src/middlewares/error-middleware.ts
var errorHandler = (err, req, res, next) => {
  let message = "An error occurred";
  if ("message" in err && typeof err.message === "string") {
    message = err.message;
  }
  res.status(500).json({ message });
};

// src/app.ts
var app = express2();
app.use(express2.json());
app.use(helmet());
app.use(cors({ origin: "*" }));
app.use("/email", email_router_default);
app.use(errorHandler);
var app_default = app;

// src/server.ts
var port = process.env.PORT || 8e3;
app_default.listen(port, () => {
  console.log(`Listening to port ${port}...`);
});
