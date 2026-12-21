// Models/Kliniko/Message.js
import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    service: { type: String, default: "General Consultation" },
    message: { type: String, required: true },
  },
  { timestamps: true },
);

export default mongoose.models.KlinikoMessage ||
  mongoose.model("KlinikoMessage", MessageSchema);
