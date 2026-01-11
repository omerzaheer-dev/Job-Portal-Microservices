import { User } from "../models/user.model.ts";

export async function cleanupExpiredTokens() {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000); // 3 days
  await User.updateMany(
    { "refreshTokens.createdAt": { $lte: cutoff } },
    { $pull: { refreshTokens: { createdAt: { $lte: cutoff } } } },
  ).exec();
  console.log(`[${new Date().toISOString()}] Cleaned expired refresh tokens.`);
}
