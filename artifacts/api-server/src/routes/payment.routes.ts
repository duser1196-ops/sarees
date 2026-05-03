import { Router } from "express";
import {
  createRazorpayOrder,
  verifyPayment,
  getPaymentConfig,
} from "../controllers/payment.controller.js";

const router = Router();

router.get("/config",        getPaymentConfig);
router.post("/create-order", createRazorpayOrder);
router.post("/verify",       verifyPayment);

export default router;
