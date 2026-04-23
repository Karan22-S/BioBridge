import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["biogas"], default: "biogas", required: true },
    deliveryType: { type: String, enum: ["cylinder"], default: "cylinder" },
    quantity: { type: Number, required: true },
    unit: { type: String, default: "kg" },
    price: { type: Number, required: true },
    location: { type: String, default: "" },
    pincode: { type: String, default: "" },
    plantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);
export default Product;
