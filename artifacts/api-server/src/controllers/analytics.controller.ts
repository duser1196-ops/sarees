import type { Request, Response, NextFunction } from "express";
import { Saree } from "../models/Saree.js";
import { Collection } from "../models/Collection.js";
import { Enquiry } from "../models/Enquiry.js";
import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"] as const;

/* ── GET /api/analytics ──────────────────────────────────── */
export async function getAnalytics(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const now     = new Date();
    const yearAgo = new Date(now.getFullYear() - 1, now.getMonth() + 1, 1);

    const [
      totalSarees,
      totalCollections,
      totalCustomers,
      enquiriesCount,
      totalOrders,
      revenueAgg,
      recentSarees,
      monthlyRaw,
      monthlyRevenueRaw,
    ] = await Promise.all([
      Saree.countDocuments(),
      Collection.countDocuments(),
      Customer.countDocuments(),
      Enquiry.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ["paid", "cod"] } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Saree.find().populate("collection", "name").sort({ createdAt: -1 }).limit(5).lean(),
      Saree.aggregate([
        { $match: { createdAt: { $gte: yearAgo } } },
        { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: yearAgo }, paymentStatus: { $in: ["paid", "cod"] } } },
        { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, revenue: { $sum: "$total" } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    const monthlyMap = new Map<string, number>();
    for (const entry of monthlyRaw as { _id: { year: number; month: number }; count: number }[]) {
      monthlyMap.set(`${entry._id.year}-${entry._id.month}`, entry.count);
    }
    const revenueMap = new Map<string, number>();
    for (const entry of monthlyRevenueRaw as { _id: { year: number; month: number }; revenue: number }[]) {
      revenueMap.set(`${entry._id.year}-${entry._id.month}`, entry.revenue);
    }

    const ordered: { month: string; count: number; revenue: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d   = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      ordered.push({ month: MONTHS[d.getMonth()], count: monthlyMap.get(key) ?? 0, revenue: revenueMap.get(key) ?? 0 });
    }

    res.status(200).json({
      status: "success",
      data: {
        totalSarees,
        totalCollections,
        totalCustomers,
        enquiriesCount,
        totalOrders,
        totalRevenue: (revenueAgg as { total: number }[])[0]?.total ?? 0,
        recentSarees,
        monthlySareeUploads: ordered,
      },
    });
  } catch (err) { next(err); }
}
