import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import {
  createEnquiry,
  getEnquiries,
  updateEnquiryStatus,
} from "../controllers/enquiry.controller.js";

const router = Router();

router.post("/",              createEnquiry);
router.get("/",  protect,    getEnquiries);
router.patch("/:id/status", protect, updateEnquiryStatus);

export default router;
