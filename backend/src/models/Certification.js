import mongoose from "mongoose";

const certificationSchema = new mongoose.Schema(
  {
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    certificationName: { type: String, required: true, trim: true, maxlength: 120 },
    issuingOrganization: { type: String, required: true, trim: true, maxlength: 120 },
    credentialId: { type: String, required: true, trim: true, maxlength: 100 },
    issueDate: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true
    },
    verifier: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    remarks: { type: String, trim: true, maxlength: 1000, default: "" },
    decidedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

certificationSchema.index({ applicant: 1, createdAt: -1 });
export default mongoose.model("Certification", certificationSchema);
