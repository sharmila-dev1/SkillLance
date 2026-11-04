import mongoose from "mongoose";

export const ROLES = ["client", "freelancer"];
export const EXPERIENCE_LEVELS = ["entry", "intermediate", "expert"];

const portfolioItemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  projectUrl: { type: String, trim: true, maxlength: 500, default: "" },
  imageUrl: { type: String, trim: true, maxlength: 500, default: "" },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name must be at most 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: { values: ROLES, message: "Role must be client or freelancer" },
      required: [true, "Role is required"],
    },
    profileImage: { type: String, trim: true, maxlength: 500, default: "" },
    bio: { type: String, trim: true, maxlength: 1000, default: "" },
    location: { type: String, trim: true, maxlength: 100, default: "" },

    // Freelancer-only fields
    skills: {
      type: [{ type: String, trim: true, maxlength: 40 }],
      default: [],
    },
    hourlyRate: { type: Number, min: 0, max: 10000, default: 0 },
    experienceLevel: { type: String, enum: EXPERIENCE_LEVELS },
    portfolio: { type: [portfolioItemSchema], default: [] },
    averageRating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
);

const FREELANCER_ONLY_FIELDS = [
  "skills",
  "hourlyRate",
  "experienceLevel",
  "portfolio",
  "averageRating",
  "reviewCount",
];

userSchema.pre("validate", function () {
  if (this.role === "client") {
    FREELANCER_ONLY_FIELDS.forEach((field) => {
      this[field] = undefined;
    });
  }
});

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

userSchema.index({ role: 1, averageRating: -1 });
userSchema.index({ skills: 1 });

export default mongoose.model("User", userSchema);
