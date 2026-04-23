import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderType: { type: String, enum: ["material", "product"], required: true },
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: "Material" },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quantity: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    paymentMode: { type: String, enum: ["cod", "online"], default: "cod" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    transportPartner: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "shipped", "delivered"],
      default: "pending",
    },
    statusHistory: [
      {
        status: { type: String },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
