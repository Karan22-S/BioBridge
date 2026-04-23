import mongoose from "mongoose";

const materialSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["cow dung", "crop waste"],
      required: true,
    },
    quantity: { type: Number, required: true },
    unit: { type: String, enum: ["kg", "tons"], default: "kg" },
    price: { type: Number, required: true },
    location: { type: String, required: true },
    pincode: { type: String, default: "" },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Material = mongoose.model("Material", materialSchema);
export default Material;
