import mongoose from "mongoose";
import { config } from "../constants.ts";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
function attachConnectionListeners(): void {
  const connection = mongoose.connection;

  connection.on("connected", () => {
    console.log(`\n✅ MongoDB connected! Host: ${connection.host}, DB: ${connection.name}`);
  });

  connection.on("error", (err: Error) => {
    console.error("❌ MongoDB connection error:", err);
  });

  connection.on("disconnected", () => {
    console.warn("⚠️ MongoDB disconnected!");
  });

  connection.on("reconnected", () => {
    console.log("🔁 MongoDB reconnected!");
  });
}

const connectDB = async (): Promise<void> => {
  try {
    const host = config.MONGODB_URI ?? process.env.MONGODB_URI;
    if (!host) {
      throw new Error("MONGODB_URI is not defined in environment variables.");
    }
    const url = `${host}/${config.DB_NAME}`;
    attachConnectionListeners();
    const connectionInstance = await mongoose.connect(
      url as string,
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      } as mongoose.ConnectOptions
    );
    console.log(`Initial connection established. Host: ${connectionInstance.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};
export default connectDB;
