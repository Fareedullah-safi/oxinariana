import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, trim: true, maxlength: 160, default: "" },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    subject: { type: String, trim: true, maxlength: 160, default: "" },
    message: { type: String, required: true, maxlength: 2000 },
    lang: { type: String, default: "en" },
    ip: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "contact_messages" }
);

schema.index({ createdAt: -1 });

export default mongoose.models.ContactMessage || mongoose.model("ContactMessage", schema);
