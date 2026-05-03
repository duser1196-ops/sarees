import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import { AppError } from "../utils/AppError.js";

function getRazorpay() {
  const keyId  = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) {
    throw new AppError("Payment gateway not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.", 503);
  }
  return { keyId, keySecret };
}

/* ── POST /api/payment/create-order ───────────────────────── */
export async function createRazorpayOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { keyId, keySecret } = getRazorpay();
    const body   = req.body as Record<string, unknown>;
    const amount = typeof body["amount"] === "number" ? body["amount"] : parseFloat(String(body["amount"]));

    if (!isFinite(amount) || amount <= 0) throw new AppError("Amount must be a positive number.", 400);

    const Razorpay = (await import("razorpay")).default;
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

    const order = await razorpay.orders.create({
      amount:   Math.round(amount * 100), // paise
      currency: "INR",
      receipt:  `ananya_${Date.now()}`,
    });

    res.status(200).json({
      status:       "success",
      razorpayOrderId: order.id,
      amount:       order.amount,
      currency:     order.currency,
      keyId,
    });
  } catch (err) { next(err); }
}

/* ── POST /api/payment/verify ─────────────────────────────── */
export async function verifyPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { keySecret } = getRazorpay();
    const body = req.body as Record<string, string>;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new AppError("Payment verification data is incomplete.", 400);
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      throw new AppError("Payment signature verification failed.", 400);
    }

    res.status(200).json({ status: "success", verified: true, razorpay_payment_id });
  } catch (err) { next(err); }
}

/* ── GET /api/payment/config ──────────────────────────────── */
export async function getPaymentConfig(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const keyId = process.env["RAZORPAY_KEY_ID"];
    res.status(200).json({
      status:  "success",
      enabled: !!(keyId && process.env["RAZORPAY_KEY_SECRET"]),
      keyId:   keyId ?? null,
    });
  } catch (err) { next(err); }
}
