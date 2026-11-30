import mongoose from "mongoose";

const { Schema, model } = mongoose;
const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["creator", "contributor", "admin"], required: true },
  academicDetails: { type: String, default: "" },
  interests: [{ type: String }],
  profileImage: { type: String, default: "" }
}, { timestamps: true });

const projectSchema = new Schema({
  creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 8000 },
  category: { type: String, required: true },
  academicDomain: { type: String, default: "" },
  images: [{ type: String }],
  fundingGoal: { type: Number, required: true, min: 1 },
  fundingPurpose: { type: String, default: "" },
  deadline: { type: Date, required: true },
  status: { type: String, enum: ["pending", "approved", "rejected", "active", "completed", "expired"], default: "pending" },
  rejectionReason: { type: String, default: "" },
  totalRaised: { type: Number, default: 0 },
  contributorCount: { type: Number, default: 0 },
  approvedAt: Date
}, { timestamps: true });
projectSchema.index({ status: 1, category: 1, deadline: 1 });
projectSchema.index({ title: "text", description: "text" });

const contributionSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },

  // Optional: null means the contribution was made anonymously
  contributor: {
    type: Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  amount: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["pending", "successful", "failed"], default: "pending" },
  paymentReference: { type: String, unique: true, sparse: true },
  paymentMode: { type: String, default: "development-demo" }
}, { timestamps: true });

const commentSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true, maxlength: 2000 },
  parent: { type: Schema.Types.ObjectId, ref: "Comment", default: null }
}, { timestamps: true });

const updateSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  message: { type: String, required: true, maxlength: 5000 },
  images: [String]
}, { timestamps: true });

const notificationSchema = new Schema({
  recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: { type: String, default: "" },
  read: { type: Boolean, default: false }
}, { timestamps: true });

const feedbackSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  contributor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  message: { type: String, required: true, maxlength: 3000 },
  response: { type: String, default: "" },
  respondedAt: Date
}, { timestamps: true });
feedbackSchema.index({ project: 1, contributor: 1 }, { unique: true });

const mlAnalysisSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  riskScore: Number,
  riskLevel: String,
  reasons: [String],
  modelVersion: String
}, { timestamps: true });

export const User = model("User", userSchema);
export const Project = model("Project", projectSchema);
export const Contribution = model("Contribution", contributionSchema);
export const Comment = model("Comment", commentSchema);
export const ProjectUpdate = model("ProjectUpdate", updateSchema);
export const Notification = model("Notification", notificationSchema);
export const Feedback = model("Feedback", feedbackSchema);
export const MLAnalysis = model("MLAnalysis", mlAnalysisSchema);
