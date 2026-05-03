import type { Request, Response, NextFunction } from "express";
import { Saree } from "../models/Saree.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../services/cloudinary.service.js";
import { AppError } from "../utils/AppError.js";
import {
  requireString,
  requirePositiveNumber,
  validateMongoId,
  parsePagination,
} from "../middlewares/validate.js";
import { sendWhatsAppNotification } from "../utils/whatsapp.js";

/* ── GET /sarees ─────────────────────────────────────────── */
export async function getAllSarees(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string>;
    const { page, limit, skip } = parsePagination(q, { limit: 20 });

    const filter: Record<string, unknown> = {};
    if (q["collection"]) {
      validateMongoId(q["collection"], "collection");
      filter["collection"] = q["collection"];
    }
    if (q["fabric"])   filter["fabric"]   = { $regex: q["fabric"].trim(),   $options: "i" };
    if (q["color"])    filter["color"]    = { $regex: q["color"].trim(),    $options: "i" };
    if (q["occasion"]) filter["occasion"] = { $regex: q["occasion"].trim(), $options: "i" };
    if (q["inStock"] === "true") filter["stock"] = { $gt: 0 };
    if (q["q"]) filter["$text"] = { $search: q["q"].trim() };
    if (q["minPrice"] || q["maxPrice"]) {
      const priceFilter: Record<string, number> = {};
      if (q["minPrice"]) priceFilter["$gte"] = Number(q["minPrice"]);
      if (q["maxPrice"]) priceFilter["$lte"] = Number(q["maxPrice"]);
      filter["price"] = priceFilter;
    }

    /* sort */
    const sortMap: Record<string, Record<string, 1 | -1>> = {
      "price-asc":  { price: 1 },
      "price-desc": { price: -1 },
      "newest":     { createdAt: -1 },
      "oldest":     { createdAt: 1 },
    };
    const sort = sortMap[q["sort"] ?? "newest"] ?? { createdAt: -1 };

    const [sarees, total] = await Promise.all([
      Saree.find(filter)
        .populate("collection", "name image")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Saree.countDocuments(filter),
    ]);

    res.status(200).json({
      status: "success",
      count:  sarees.length,
      total,
      page,
      pages:  Math.ceil(total / limit),
      data:   sarees,
    });
  } catch (err) { next(err); }
}

/* ── GET /sarees/:id ─────────────────────────────────────── */
export async function getSareeById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    validateMongoId(req.params["id"] ?? "", "saree id");
    const saree = await Saree.findById(req.params["id"])
      .populate("collection", "name image")
      .lean();
    if (!saree) throw new AppError("Saree not found.", 404);
    res.status(200).json({ status: "success", data: saree });
  } catch (err) { next(err); }
}

/* ── POST /sarees ────────────────────────────────────────── */
export async function createSaree(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;

    const title       = requireString(body["title"],      "Title",      { max: 200 });
    const fabric      = requireString(body["fabric"],     "Fabric",     { max: 100 });
    const collection  = requireString(body["collection"], "Collection");
    const price       = requirePositiveNumber(body["price"], "Price");
    const description = typeof body["description"] === "string" ? body["description"].trim().slice(0, 3000) : "";
    const color       = typeof body["color"]       === "string" ? body["color"].trim().slice(0, 50)   : "";
    const occasion    = typeof body["occasion"]    === "string" ? body["occasion"].trim().slice(0, 100) : "";
    const stock       = typeof body["stock"]       !== "undefined" ? Math.max(0, parseInt(String(body["stock"]), 10) || 0) : 1;
    const tags        = typeof body["tags"]        === "string"
      ? body["tags"].split(",").map((t) => t.trim()).filter(Boolean)
      : Array.isArray(body["tags"]) ? (body["tags"] as string[]) : [];

    validateMongoId(collection, "collection");

    const files = req.files as Express.Multer.File[] | undefined;
    if (!files?.length) throw new AppError("At least one image is required.", 400);

    const uploads = await Promise.all(
      files.map((f) => uploadToCloudinary(f.buffer, "ananya/sarees", { width: 1600 })),
    );

    const saree = await Saree.create({
      title, description, price, fabric, color, occasion, stock, tags,
      collection,
      images: uploads.map((u) => u.url),
    });

    const populated = await saree.populate("collection", "name");

    try { sendWhatsAppNotification({ title, price }); } catch { /* non-blocking */ }
    try {
      const { getIo } = await import("../socket/index.js");
      getIo().emit("new_saree", { title, price, image: uploads[0]?.url ?? "" });
    } catch { /* socket may not be ready */ }

    res.status(201).json({ status: "success", data: populated });
  } catch (err) { next(err); }
}

/* ── PUT /sarees/:id ─────────────────────────────────────── */
export async function updateSaree(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    validateMongoId(req.params["id"] ?? "", "saree id");
    const saree = await Saree.findById(req.params["id"]);
    if (!saree) throw new AppError("Saree not found.", 404);

    const body = req.body as Record<string, unknown>;

    if (body["title"] !== undefined)       saree.title       = requireString(body["title"],      "Title",  { max: 200 });
    if (body["fabric"] !== undefined)      saree.fabric      = requireString(body["fabric"],     "Fabric", { max: 100 });
    if (body["description"] !== undefined) saree.description = String(body["description"]).trim().slice(0, 3000);
    if (body["color"] !== undefined)       saree.color       = String(body["color"]).trim().slice(0, 50);
    if (body["occasion"] !== undefined)    saree.occasion    = String(body["occasion"]).trim().slice(0, 100);
    if (body["stock"] !== undefined)       saree.stock       = Math.max(0, parseInt(String(body["stock"]), 10) || 0);
    if (Array.isArray(body["tags"]))       saree.tags        = (body["tags"] as string[]).map((t) => String(t).trim()).filter(Boolean);
    else if (typeof body["tags"] === "string") saree.tags   = body["tags"].split(",").map((t) => t.trim()).filter(Boolean);

    if (body["collection"] !== undefined) {
      const col = requireString(body["collection"], "Collection");
      validateMongoId(col, "collection");
      saree.collection = col as unknown as typeof saree.collection;
    }
    if (body["price"] !== undefined) saree.price = requirePositiveNumber(body["price"], "Price");

    const files = req.files as Express.Multer.File[] | undefined;
    if (files?.length) {
      const oldUrls = saree.images;
      const uploads = await Promise.all(
        files.map((f) => uploadToCloudinary(f.buffer, "ananya/sarees", { width: 1600 })),
      );
      saree.images = uploads.map((u) => u.url);
      void Promise.allSettled(
        oldUrls.map((url) => {
          const publicId = extractPublicId(url);
          return publicId ? deleteFromCloudinary(publicId) : Promise.resolve();
        }),
      );
    }

    await saree.save();
    const populated = await saree.populate("collection", "name");
    res.status(200).json({ status: "success", data: populated });
  } catch (err) { next(err); }
}

/* ── DELETE /sarees/:id ──────────────────────────────────── */
export async function deleteSaree(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    validateMongoId(req.params["id"] ?? "", "saree id");
    const saree = await Saree.findByIdAndDelete(req.params["id"]);
    if (!saree) throw new AppError("Saree not found.", 404);
    void Promise.allSettled(
      saree.images.map((url) => {
        const publicId = extractPublicId(url);
        return publicId ? deleteFromCloudinary(publicId) : Promise.resolve();
      }),
    );
    res.status(200).json({ status: "success", message: "Saree deleted." });
  } catch (err) { next(err); }
}

function extractPublicId(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z]{2,4})?$/i);
  return match?.[1] ?? null;
}
