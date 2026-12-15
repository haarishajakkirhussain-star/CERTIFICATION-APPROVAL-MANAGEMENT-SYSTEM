import { Router } from "express";
import mongoose from "mongoose";
import Certification from "../models/Certification.js";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

router.post("/", allowRoles("APPLICANT"), asyncHandler(async (req, res) => {
  const { certificationName, issuingOrganization, credentialId, issueDate, notes = "" } = req.body;
  if (!certificationName?.trim() || !issuingOrganization?.trim() || !credentialId?.trim() || !issueDate) {
    return res.status(400).json({
      message: "Certification name, issuing organization, credential ID and issue date are required."
    });
  }
  const parsedDate = new Date(issueDate);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate > new Date()) {
    return res.status(400).json({ message: "Enter a valid issue date that is not in the future." });
  }

  const request = await Certification.create({
    applicant: req.user._id,
    certificationName: certificationName.trim(),
    issuingOrganization: issuingOrganization.trim(),
    credentialId: credentialId.trim(),
    issueDate: parsedDate,
    notes: String(notes).trim()
  });
  res.status(201).json({ message: "Certification request submitted.", request });
}));

router.get("/mine", allowRoles("APPLICANT"), asyncHandler(async (req, res) => {
  const requests = await Certification.find({ applicant: req.user._id })
    .populate("verifier", "name email")
    .sort({ createdAt: -1 });
  res.json({ requests });
}));

router.get("/pending", allowRoles("VERIFIER"), asyncHandler(async (req, res) => {
  const requests = await Certification.find({ status: "PENDING" })
    .populate("applicant", "name email")
    .sort({ createdAt: 1 });
  res.json({ requests });
}));

router.get("/", allowRoles("VERIFIER"), asyncHandler(async (req, res) => {
  const requests = await Certification.find()
    .populate("applicant", "name email")
    .populate("verifier", "name email")
    .sort({ createdAt: -1 });
  res.json({ requests });
}));

router.patch("/:id/decision", allowRoles("VERIFIER"), asyncHandler(async (req, res) => {
  const { decision, remarks = "" } = req.body;
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid certification request ID." });
  }
  const normalizedDecision = String(decision || "").toUpperCase();
  if (!["APPROVED", "REJECTED"].includes(normalizedDecision)) {
    return res.status(400).json({ message: "Decision must be APPROVED or REJECTED." });
  }
  if (String(remarks).length > 1000) {
    return res.status(400).json({ message: "Remarks cannot exceed 1000 characters." });
  }

  // Critical rule: atomic compare-and-set. Only PENDING can transition once.
  const updated = await Certification.findOneAndUpdate(
    { _id: req.params.id, status: "PENDING" },
    {
      $set: {
        status: normalizedDecision,
        verifier: req.user._id,
        remarks: String(remarks).trim(),
        decidedAt: new Date()
      }
    },
    { new: true, runValidators: true }
  ).populate("applicant", "name email").populate("verifier", "name email");

  if (!updated) {
    const exists = await Certification.exists({ _id: req.params.id });
    return res.status(exists ? 409 : 404).json({
      message: exists
        ? "This request has already been verified or rejected. No further action is allowed."
        : "Certification request not found."
    });
  }

  res.json({ message: `Request ${normalizedDecision.toLowerCase()} successfully.`, request: updated });
}));

export default router;
