import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcrypt";
import Jwt from "jsonwebtoken";
import type { JwtPayload, Secret, SignOptions } from "jsonwebtoken";

export interface IRefreshToken extends Document {
  tokenId: string;
  tokenHash: string;
  userAgent?: string;
  createdAt: Date;
  expiresAt: Date;
}
const RefreshTokenSchema = new Schema<IRefreshToken>({
  tokenId: {
    type: String,
    required: true,
    index: true,
  },
  tokenHash: {
    type: String,
    required: true,
  },
  userAgent: {
    type: String,
  },
  createdAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

export interface IUser extends Document {
  username: string;
  fullName: string;
  email: string;
  password: string;
  profilePicture?: string;
  role: "student" | "instructor" | "admin";
  isVerified: boolean;
  refreshTokens: IRefreshToken[];
  courses: mongoose.Types.ObjectId[];
  resetPasswordToken?: string;
  resetPasswordTokenExpiry?: Date;
  emailVerificationToken?: string | undefined;
  emailVerificationTokenExpiry?: Date | undefined;
  createdAt?: Date;
  updatedAt?: Date;
  // isPasswordValid(_password: string): Promise<boolean>;
  isPasswordValid(password: string): Promise<boolean>;
  generateAccessToken(): string;
  verifyAccessToken(token: string): JwtPayload | string | null;
  generateRefreshToken(): {
    tokenId: string;
    tokenString: string;
    combined: string;
    tokenHash: string;
  };
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 50,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 100,
      trim: true,
    },
    profilePicture: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      required: true,
      enum: ["student", "instructor", "admin"],
      default: "student",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    refreshTokens: {
      type: [RefreshTokenSchema],
      default: [],
    },
    courses: [
      {
        type: Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    resetPasswordToken: {
      type: String,
    },
    resetPasswordTokenExpiry: {
      type: Date,
    },
    emailVerificationToken: {
      type: String,
    },
    emailVerificationTokenExpiry: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
userSchema.methods.isPasswordValid = async function (password: string): Promise<boolean> {
  if (!this.password) return false;
  return await bcrypt.compare(password, this.password);
};
userSchema.methods.generateAccessToken = function (this: IUser): string {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is not defined");
  }
  const expiresInEnv = process.env.ACCESS_TOKEN_EXPIRY ?? "15m";
  const expiresIn: SignOptions["expiresIn"] = /^\d+$/.test(expiresInEnv)
    ? Number(expiresInEnv)
    : (expiresInEnv as `${number}${"s" | "m" | "h" | "d"}`);
  const payload = {
    _id: this._id?.toString?.() ?? this._id,
    email: this.email,
    username: this.username,
  };
  return Jwt.sign(payload, secret as Secret, { expiresIn });
};
userSchema.methods.verifyAccessToken = function (token: string): JwtPayload | string | null {
  const secret = process.env.ACCESS_TOKEN_SECRET as Secret | undefined;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET is not defined");
  try {
    return Jwt.verify(token, secret);
  } catch {
    return null;
  }
};

export const User: Model<IUser> = mongoose.model<IUser>("User", userSchema);
