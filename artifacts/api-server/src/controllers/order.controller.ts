import type { Request, Response, NextFunction } from "express";
import { Order, type IOrderItem, type IShippingAddress } from "../models/Order.js";
import { AppError } from "../utils/AppError.js";
import { requireString, parsePagination } from "../middlewares/validate.js";

/* ── POST /api/orders ──────────────────────────────────────── */
export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;

    const customerName  = requireString(body["customerName"],  "Customer name",  { max: 100 });
    const customerEmail = requireString(body["customerEmail"], "Customer email", { max: 254 });
    const customerPhone = requireString(body["customerPhone"], "Customer phone", { max: 20  });

    const rawItems = body["items"];
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      throw new AppError("Order must contain at least one item.", 400);
    }
    const items: IOrderItem[] = (rawItems as Record<string, unknown>[]).map((it) => ({
      saree: typeof it["sareeId"] === "string" ? it["sareeId"] : "",
      title: requireString(it["title"], "Item title"),
      price: typeof it["price"] === "number" ? it["price"] : parseFloat(String(it["price"])),
      qty:   typeof it["qty"]   === "number" ? it["qty"]   : parseInt(String(it["qty"]), 10),
      img:   typeof it["img"]   === "string" ? it["img"]   : "",
    }));

    const rawAddr = body["shippingAddress"] as Record<string, unknown>;
    if (!rawAddr) throw new AppError("Shipping address is required.", 400);
    const shippingAddress: IShippingAddress = {
      name:    requireString(rawAddr["name"],    "Recipient name"),
      phone:   requireString(rawAddr["phone"],   "Recipient phone"),
      line1:   requireString(rawAddr["line1"],   "Address line 1"),
      city:    requireString(rawAddr["city"],    "City"),
      state:   requireString(rawAddr["state"],   "State"),
      pincode: requireString(rawAddr["pincode"], "Pincode"),
    };

    const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    const total    = subtotal; // no shipping/tax for now

    const razorpayOrderId  = typeof body["razorpayOrderId"]  === "string" ? body["razorpayOrderId"]  : undefined;
    const razorpayPaymentId= typeof body["razorpayPaymentId"] === "string" ? body["razorpayPaymentId"] : undefined;
    const razorpaySignature= typeof body["razorpaySignature"] === "string" ? body["razorpaySignature"] : undefined;
    const paymentStatus    = (razorpayPaymentId ? "paid" : body["paymentMode"] === "cod" ? "cod" : "pending") as "paid" | "cod" | "pending";

    const order = await Order.create({
      customer:      req.customer?.id ?? null,
      customerName,
      customerEmail,
      customerPhone,
      items,
      shippingAddress,
      subtotal,
      total,
      paymentStatus,
      orderStatus:   paymentStatus === "paid" ? "confirmed" : "pending",
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    res.status(201).json({ status: "success", data: order });
  } catch (err) { next(err); }
}

/* ── GET /api/orders/my ─────────────────────────────────── */
export async function getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, string>);
    const [orders, total] = await Promise.all([
      Order.find({ customer: req.customer!.id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments({ customer: req.customer!.id }),
    ]);
    res.status(200).json({ status: "success", count: orders.length, total, page, pages: Math.ceil(total / limit), data: orders });
  } catch (err) { next(err); }
}

/* ── GET /api/orders/:id ─────────────────────────────────── */
export async function getOrderById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await Order.findById(req.params["id"]).lean();
    if (!order) throw new AppError("Order not found.", 404);
    /* allow owner or admin */
    const customerId = req.customer?.id;
    const isAdmin    = !!req.admin;
    if (!isAdmin && order.customer?.toString() !== customerId) {
      throw new AppError("Not authorised to view this order.", 403);
    }
    res.status(200).json({ status: "success", data: order });
  } catch (err) { next(err); }
}

/* ── GET /api/orders (admin) ─────────────────────────────── */
export async function getAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string>;
    const { page, limit, skip } = parsePagination(q);
    const filter: Record<string, unknown> = {};
    if (q["orderStatus"])   filter["orderStatus"]   = q["orderStatus"];
    if (q["paymentStatus"]) filter["paymentStatus"] = q["paymentStatus"];

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);
    res.status(200).json({ status: "success", count: orders.length, total, page, pages: Math.ceil(total / limit), data: orders });
  } catch (err) { next(err); }
}

/* ── PATCH /api/orders/:id/status (admin) ─────────────────── */
export async function updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body   = req.body as Record<string, unknown>;
    const status = requireString(body["orderStatus"] ?? body["status"], "Order status");
    const valid  = ["pending","confirmed","processing","shipped","delivered","cancelled"];
    if (!valid.includes(status)) throw new AppError(`Invalid status. Must be one of: ${valid.join(", ")}`, 400);

    const order = await Order.findByIdAndUpdate(
      req.params["id"],
      { $set: { orderStatus: status } },
      { new: true },
    );
    if (!order) throw new AppError("Order not found.", 404);
    res.status(200).json({ status: "success", data: order });
  } catch (err) { next(err); }
}

/* ── GET /api/orders/stats (admin) ──────────────────────── */
export async function getOrderStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [totalOrders, revenue, recentOrders] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ["paid", "cod"] } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);
    res.status(200).json({
      status: "success",
      data: {
        totalOrders,
        totalRevenue: (revenue as { total: number }[])[0]?.total ?? 0,
        recentOrders,
      },
    });
  } catch (err) { next(err); }
}
