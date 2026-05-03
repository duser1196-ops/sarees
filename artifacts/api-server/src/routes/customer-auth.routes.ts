import { Router } from "express";
import {
  signup,
  login,
  me,
  updateMe,
  forgotPassword,
  resetPassword,
  getAllCustomers,
} from "../controllers/customer-auth.controller.js";
import { protectCustomer, protect } from "../middlewares/auth.js";

const router = Router();

router.post("/signup",          signup);
router.post("/login",           login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password",  resetPassword);
router.get("/me",               protectCustomer, me);
router.put("/me",               protectCustomer, updateMe);
router.get("/",                 protect, getAllCustomers); // admin only

export default router;
