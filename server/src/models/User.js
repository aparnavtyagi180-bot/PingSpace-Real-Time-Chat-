import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120
    },
    password: {
      type: String,
      required: true,
      select: false
    }
  },
  { timestamps: true }
);

userSchema.index({ name: 1 });

export default mongoose.model("User", userSchema);
