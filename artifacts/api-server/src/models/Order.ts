import mongoose, { Document, Schema, Types } from "mongoose";

export interface IOrderItem {
  saree: Types.ObjectId | string;
  title: string;
  price: number;
  qty: number;
  img: string;
}

export interface IShippingAddress {
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "cod";
export type OrderStatus   = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export interface IOrder extends Document {
  customer:        Types.ObjectId | null;
  customerName:    string;
  customerEmail:   string;
  customerPhone:   string;
  items:           IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal:        number;
  total:           number;
  paymentStatus:   PaymentStatus;
  orderStatus:     OrderStatus;
  razorpayOrderId?:   string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  notes:           string;
  createdAt:       Date;
  updatedAt:       Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    saree: { type: Schema.Types.ObjectId, ref: "Saree" },
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    qty:   { type: Number, required: true, min: 1 },
    img:   { type: String, default: "" },
  },
  { _id: false },
);

const ShippingAddressSchema = new Schema<IShippingAddress>(
  {
    name:    { type: String, required: true },
    phone:   { type: String, required: true },
    line1:   { type: String, required: true },
    city:    { type: String, required: true },
    state:   { type: String, required: true },
    pincode: { type: String, required: true },
  },
  { _id: false },
);

const OrderSchema = new Schema<IOrder>(
  {
    customer:      { type: Schema.Types.ObjectId, ref: "Customer", default: null },
    customerName:  { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    items:         { type: [OrderItemSchema], required: true, validate: { validator: (v: IOrderItem[]) => v.length > 0, message: "Order must have at least one item" } },
    shippingAddress: { type: ShippingAddressSchema, required: true },
    subtotal:      { type: Number, required: true, min: 0 },
    total:         { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ["pending","paid","failed","refunded","cod"], default: "pending" },
    orderStatus:   { type: String, enum: ["pending","confirmed","processing","shipped","delivered","cancelled"], default: "pending" },
    razorpayOrderId:   { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

OrderSchema.index({ customer: 1, createdAt: -1 });
OrderSchema.index({ orderStatus: 1 });
OrderSchema.index({ razorpayOrderId: 1 });

export const Order = mongoose.model<IOrder>("Order", OrderSchema);
