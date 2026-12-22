import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    note: { type: String, default: "", maxlength: 240 },
    kind: { type: String, enum: ["manual", "auto"], default: "manual" },
    sections: { type: [mongoose.Schema.Types.Mixed], default: [] }, // [{ key, content, cards }]
  },
  { timestamps: true }
);

export default mongoose.models.Backup || mongoose.model("Backup", schema);
