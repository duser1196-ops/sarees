import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import { Customer } from "../models/Customer.js";
import { signToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";
import { requireString, requireEmail, requirePassword } from "../middlewares/validate.js";

/* ── POST /api/customers/signup ──────────────────────────── */
export async function signup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body     = req.body as Record<string, unknown>;
    const name     = requireString(body["name"],  "Name",  { max: 100 });
    const email    = requireEmail(body["email"]);
    const password = requirePassword(body["password"]);
    const phone    = typeof body["phone"] === "string" ? body["phone"].trim() : "";

    const existing = await Customer.findOne({ email });
    if (existing) throw new AppError("An account with this email already exists.", 409);

    const customer = await Customer.create({ name, email, password, phone });
    let token: string;
    try {
      token = signToken({ id: customer.id as string, email: customer.email, role: "customer" });
    } catch {
      throw new AppError("Authentication service is not configured. Please set JWT_SECRET.", 503);
    }

    res.status(201).json({
      status: "success",
      token,
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    });
  } catch (err) { next(err); }
}

/* ── POST /api/customers/login ───────────────────────────── */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body     = req.body as Record<string, unknown>;
    const email    = requireEmail(body["email"]);
    const password = requirePassword(body["password"]);

    const customer = await Customer.findOne({ email }).select("+password");
    const valid    = customer ? await customer.comparePassword(password) : false;
    if (!customer || !valid) throw new AppError("Invalid email or password.", 401);

    let token: string;
    try {
      token = signToken({ id: customer.id as string, email: customer.email, role: "customer" });
    } catch {
      throw new AppError("Authentication service is not configured. Please set JWT_SECRET.", 503);
    }

    res.status(200).json({
      status: "success",
      token,
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    });
  } catch (err) { next(err); }
}

/* ── GET /api/customers/me ───────────────────────────────── */
export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await Customer.findById(req.customer!.id).lean();
    if (!customer) throw new AppError("Customer not found.", 404);
    res.status(200).json({
      status: "success",
      customer: {
        id:      (customer._id as { toString(): string }).toString(),
        name:    customer.name,
        email:   customer.email,
        phone:   customer.phone,
        address: customer.address,
      },
    });
  } catch (err) { next(err); }
}

/* ── PUT /api/customers/me ───────────────────────────────── */
export async function updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    const update: Record<string, unknown> = {};
    if (body["name"])  update["name"]  = requireString(body["name"],  "Name",  { max: 100 });
    if (body["phone"]) update["phone"] = requireString(body["phone"], "Phone", { max: 20  });
    if (body["address"] && typeof body["address"] === "object") {
      const addr = body["address"] as Record<string, unknown>;
      update["address"] = {
        line1:   typeof addr["line1"]   === "string" ? addr["line1"].trim()   : "",
        city:    typeof addr["city"]    === "string" ? addr["city"].trim()    : "",
        state:   typeof addr["state"]   === "string" ? addr["state"].trim()   : "",
        pincode: typeof addr["pincode"] === "string" ? addr["pincode"].trim() : "",
      };
    }
    const updated = await Customer.findByIdAndUpdate(req.customer!.id, { $set: update }, { new: true, runValidators: true }).lean();
    if (!updated) throw new AppError("Customer not found.", 404);
    res.status(200).json({
      status: "success",
      customer: { id: (updated._id as { toString(): string }).toString(), name: updated.name, email: updated.email, phone: updated.phone, address: updated.address },
    });
  } catch (err) { next(err); }
}

/* ── POST /api/customers/forgot-password ─────────────────── */
export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body  = req.body as Record<string, unknown>;
    const email = requireEmail(body["email"]);

    const customer = await Customer.findOne({ email }).select("+resetPasswordToken +resetPasswordExpires");
    if (!customer) {
      res.status(200).json({ status: "success", message: "If that email exists, a reset link has been sent." });
      return;
    }

    const rawToken = customer.createPasswordResetToken();
    await customer.save({ validateBeforeSave: false });

    const resetUrl = `${req.protocol}://${req.get("host")}/reset-password?token=${rawToken}`;
    const devMode  = process.env["NODE_ENV"] !== "production";

    /* Try to send email — in dev/unconfigured, return the link directly */
    let emailSent = false;
    try {
      const SMTP_HOST = process.env["SMTP_HOST"];
      const SMTP_USER = process.env["SMTP_USER"];
      const SMTP_PASS = process.env["SMTP_PASS"];
      if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
        const nodemailer = await import("nodemailer");
        const transport  = nodemailer.default.createTransport({ host: SMTP_HOST, port: 587, auth: { user: SMTP_USER, pass: SMTP_PASS } });
        await transport.sendMail({
          from:    `"Ananya Sarees" <${SMTP_USER}>`,
          to:      email,
          subject: "Reset your Ananya password",
          text:    `Click this link to reset your password (valid 1 hour):\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
        });
        emailSent = true;
      }
    } catch { /* non-blocking */ }

    res.status(200).json({
      status:  "success",
      message: "If that email exists, a reset link has been sent.",
      ...(devMode && !emailSent ? { devResetUrl: resetUrl } : {}),
    });
  } catch (err) { next(err); }
}

/* ── POST /api/customers/reset-password ──────────────────── */
export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body     = req.body as Record<string, unknown>;
    const rawToken = requireString(body["token"],    "Token",       { max: 200 });
    const password = requirePassword(body["password"]);

    const hashed   = crypto.createHash("sha256").update(rawToken).digest("hex");
    const customer = await Customer.findOne({
      resetPasswordToken:   hashed,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!customer) throw new AppError("Reset token is invalid or has expired.", 400);

    customer.password             = password;
    customer.resetPasswordToken   = undefined;
    customer.resetPasswordExpires = undefined;
    await customer.save();

    const token = signToken({ id: customer.id as string, email: customer.email, role: "customer" });
    res.status(200).json({ status: "success", token, message: "Password reset successful." });
  } catch (err) { next(err); }
}

/* ── GET /api/customers (admin) ─────────────────────────── */
export async function getAllCustomers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q     = req.query as Record<string, string>;
    const page  = Math.max(1, parseInt(q["page"]  ?? "1",  10) || 1);
    const limit = Math.min(100, parseInt(q["limit"] ?? "20", 10) || 20);
    const skip  = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      Customer.find().sort({ createdAt: -1 }).skip(skip).limit(limit).select("-__v").lean(),
      Customer.countDocuments(),
    ]);

    res.status(200).json({
      status: "success",
      count:  customers.length,
      total,
      page,
      pages:  Math.ceil(total / limit),
      data:   customers.map((c) => ({
        id:        (c._id as { toString(): string }).toString(),
        name:      c.name,
        email:     c.email,
        phone:     c.phone,
        address:   c.address,
        createdAt: c.createdAt,
      })),
    });
  } catch (err) { next(err); }
}
