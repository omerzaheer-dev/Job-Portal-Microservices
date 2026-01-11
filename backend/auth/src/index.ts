import { app } from "./app.ts";
import connectDB from "./db/index.ts";

const PORT: number = Number(process.env.PORT) || 4000;
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server is running at port ${PORT}`);
    });
  })
  .catch((err: unknown) => {
    console.error("❌ MongoDB connection failed:", err);
  });
