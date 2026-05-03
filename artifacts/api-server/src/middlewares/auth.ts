import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

declare global {
  namespace Express {
    interface Request {
      admin?:    { id: string; email: string };
      customer?: { id: string; email: string; name?: string };
    }
  }
}

export function protect(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Authentication required. Provide a Bearer token.", 401);
    }
    const token   = authHeader.slice(7);
    const decoded = verifyToken(token);
    if (decoded.role !== "admin") {
      throw new AppError("Admin access required.", 403);
    }
    req.admin = { id: decoded.id, email: decoded.email };
    next();
  } catch (err: unknown) {
    if (err instanceof AppError) return next(err);
    next(new AppError("Invalid or expired token.", 401));
  }
}

export function protectCustomer(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Please log in to continue.", 401);
    }
    const token   = authHeader.slice(7);
    const decoded = verifyToken(token);
    if (decoded.role !== "customer") {
      throw new AppError("Customer access required.", 403);
    }
    req.customer = { id: decoded.id, email: decoded.email };
    next();
  } catch (err: unknown) {
    if (err instanceof AppError) return next(err);
    next(new AppError("Invalid or expired token.", 401));
  }
}

export function optionalCustomer(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      const token   = authHeader.slice(7);
      const decoded = verifyToken(token);
      if (decoded.role === "customer") {
        req.customer = { id: decoded.id, email: decoded.email };
      }
    }
  } catch { /* ignore — guest is fine */ }
  next();
}
