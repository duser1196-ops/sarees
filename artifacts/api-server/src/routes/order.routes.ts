import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
} from "../controllers/order.controller.js";
import { protectCustomer, protect, optionalCustomer } from "../middlewares/auth.js";

const router = Router();

router.post("/",             optionalCustomer, createOrder);
router.get("/my",            protectCustomer,  getMyOrders);
router.get("/stats",         protect,          getOrderStats);  // admin
router.get("/",              protect,          getAllOrders);    // admin
router.get("/:id",           optionalCustomer, getOrderById);
router.patch("/:id/status",  protect,          updateOrderStatus); // admin

export default router;
