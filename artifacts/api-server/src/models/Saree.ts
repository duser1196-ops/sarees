import mongoose, { Document, Schema, Types } from "mongoose";

export interface ISaree extends Omit<Document, "collection"> {
  title:       string;
  description: string;
  price:       number;
  fabric:      string;
  color:       string;
  occasion:    string;
  stock:       number;
  tags:        string[];
  images:      string[];
  collection:  Types.ObjectId;
  createdAt:   Date;
  updatedAt:   Date;
}

const SareeSchema = new Schema<ISaree>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title must be at most 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [3000, "Description must be at most 3000 characters"],
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be greater than 0"],
    },
    fabric: {
      type: String,
      required: [true, "Fabric is required"],
      trim: true,
      maxlength: [100, "Fabric name must be at most 100 characters"],
    },
    color: {
      type: String,
      trim: true,
      maxlength: [50, "Color must be at most 50 characters"],
      default: "",
    },
    occasion: {
      type: String,
      trim: true,
      maxlength: [100, "Occasion must be at most 100 characters"],
      default: "",
    },
    stock: {
      type: Number,
      min: [0, "Stock cannot be negative"],
      default: 1,
    },
    tags: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: "At least one image is required",
      },
    },
    collection: {
      type: Schema.Types.ObjectId,
      ref: "Collection",
      required: [true, "Collection is required"],
    },
  },
  { timestamps: true },
);

SareeSchema.index({ collection: 1, createdAt: -1 });
SareeSchema.index({ fabric: 1 });
SareeSchema.index({ color: 1 });
SareeSchema.index({ occasion: 1 });
SareeSchema.index({ price: 1 });
SareeSchema.index({ title: "text", description: "text", tags: "text" });

export const Saree = mongoose.model<ISaree>("Saree", SareeSchema);
