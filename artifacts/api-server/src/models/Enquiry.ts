import mongoose, { Document, Schema, Types } from "mongoose";

export interface IEnquiry extends Document {
  sareeId: Types.ObjectId | null;
  sareeTitle: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  message: string;
  status: "new" | "contacted" | "closed";
  createdAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    sareeId:      { type: Schema.Types.ObjectId, ref: "Saree", default: null },
    sareeTitle:   { type: String, default: "", trim: true, maxlength: 200 },
    customerName: { type: String, default: "", trim: true, maxlength: 100 },
    customerPhone:{ type: String, default: "", trim: true, maxlength: 20 },
    customerEmail:{ type: String, default: "", trim: true, lowercase: true, maxlength: 254 },
    message:      { type: String, default: "", trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  { timestamps: true },
);

EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ sareeId: 1 });
EnquirySchema.index({ status: 1 });

export const Enquiry = mongoose.model<IEnquiry>("Enquiry", EnquirySchema);
