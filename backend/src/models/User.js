import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["supplier", "plant", "customer", "admin"],
      required: true,
    },
    location: { type: String, default: "" },
    pincode: { type: String, default: "" },
    contact: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
    preferredLanguage: { type: String, enum: ["en", "hi"], default: "en" },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
