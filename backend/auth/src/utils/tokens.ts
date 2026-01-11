import crypto, { createHash } from "crypto";
import { User } from "../models/user.model.ts";

export interface TokenPair {
  tokenId: string;
  tokenString: string;
  combined: string;
}
export function generateTokenPair(): TokenPair {
  const tokenId = crypto.randomUUID();
  const tokenString = crypto.randomBytes(64).toString("hex");
  const combined = `${tokenId}.${tokenString}`;
  return { tokenId, tokenString, combined };
}
export function hashToken(tokenString: string): string {
  return createHash("sha256").update(tokenString).digest("hex");
}
export function sha256(x: string): string {
  return crypto.createHash("sha256").update(x).digest("hex");
}

interface EmailVerificationTokenResult {
  emailVerificationTokenRaw: string;
  emailVerificationToken: string;
  emailVerificationTokenExpiry: Date;
}
export async function generateEmailVerificationToken(): Promise<EmailVerificationTokenResult> {
  let emailVerificationTokenRaw: string;
  let emailVerificationToken: string;
  let user: unknown | null;
  do {
    emailVerificationTokenRaw = crypto.randomBytes(32).toString("hex");
    emailVerificationToken = hashToken(emailVerificationTokenRaw);
    user = await User.exists({ emailVerificationToken });
  } while (user);
  const emailVerificationTokenExpiry = new Date(Date.now() + 5 * 60 * 60 * 1000);
  return { emailVerificationTokenRaw, emailVerificationToken, emailVerificationTokenExpiry };
}
export interface RefreshToken {
  tokenId: string;
  combined: string;
  tokenHash: string;
  // expiresAt: Date;
}
export function generateRefreshToken(): RefreshToken {
  const { tokenId, tokenString, combined } = generateTokenPair();
  const tokenHash = hashToken(tokenString);
  // const expiresAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days
  return { tokenId, combined, tokenHash };
}
