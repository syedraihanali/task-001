import mongoose, { Schema, type Model } from "mongoose";
import { ALL_ROLES, ROLES, type Role } from "@/types/role";

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ALL_ROLES,
      required: true,
      default: ROLES.REGULAR_USER,
    },
  },
  { timestamps: true },
);

// Reuse the compiled model on hot reload to avoid OverwriteModelError.
export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ??
  mongoose.model<IUser>("User", UserSchema);
