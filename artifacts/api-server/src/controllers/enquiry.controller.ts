import type { Request, Response, NextFunction } from "express";
import { Enquiry } from "../models/Enquiry.js";
import mongoose from "mongoose";
import { getIo } from "../socket/index.js";
import { AppError } from "../utils/AppError.js";
import { requireString } from "../middlewares/validate.js";

/* ── POST /api/enquiry ───────────────────────────────────── */
export async function createEnquiry(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;

    const sareeTitle =
      typeof body["sareeTitle"] === "string" && body["sareeTitle"].trim().length > 0
        ? body["sareeTitle"].trim().slice(0, 200)
        : "General Enquiry";

    const rawId = body["sareeId"];
    const sareeId =
      typeof rawId === "string" && mongoose.Types.ObjectId.isValid(rawId)
        ? new mongoose.Types.ObjectId(rawId)
        : null;

    /* optional customer contact fields */
    const customerName  = typeof body["customerName"]  === "string" ? body["customerName"].trim().slice(0, 100) : "";
    const customerPhone = typeof body["customerPhone"] === "string" ? body["customerPhone"].trim().slice(0, 20) : "";
    const customerEmail = typeof body["customerEmail"] === "string" ? body["customerEmail"].trim().toLowerCase().slice(0, 254) : "";
    const message       = typeof body["message"]       === "string" ? body["message"].trim().slice(0, 1000) : "";

    const enquiry = await Enquiry.create({
      sareeId,
      sareeTitle,
      customerName,
      customerPhone,
      customerEmail,
      message,
    });

    /* notify admin panel via socket (non-blocking) */
    try {
      getIo().emit("new_enquiry", {
        sareeTitle,
        customerName,
        customerPhone,
        createdAt: enquiry.createdAt,
      });
    } catch { /* socket optional */ }

    res.status(201).json({ status: "success", data: { id: enquiry._id } });
  } catch (err) { next(err); }
}

/* ── GET /api/enquiry ────────────────────────────────────── */
export async function getEnquiries(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string>;
    const page  = Math.max(1, parseInt(q["page"]  ?? "1",  10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(q["limit"] ?? "50", 10) || 50));
    const skip  = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (q["status"]) filter["status"] = q["status"];

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    res.status(200).json({
      status: "success",
      count: enquiries.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: enquiries,
    });
  } catch (err) { next(err); }
}

/* ── PATCH /api/enquiry/:id/status ───────────────────────── */
export async function updateEnquiryStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    if (!id || !/^[a-f\d]{24}$/i.test(id)) throw new AppError("Invalid enquiry id.", 400);

    const body = req.body as Record<string, unknown>;
    const status = requireString(body["status"], "status");
    if (!["new", "contacted", "closed"].includes(status)) {
      throw new AppError("status must be one of: new, contacted, closed.", 422);
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
    if (!enquiry) throw new AppError("Enquiry not found.", 404);

    res.status(200).json({ status: "success", data: enquiry });
  } catch (err) { next(err); }
}
