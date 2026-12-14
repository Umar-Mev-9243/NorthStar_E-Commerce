import dns from "node:dns";
import express from "express";
import UserRouter from "./routes/users.js";
import { configDotenv } from "dotenv";
import cors from "cors";
import { connectMongoDB } from "./connection.js";
import cookieParser from "cookie-parser";
import ProductRouter from "./routes/products.js";
import PaymentRouter from "./routes/payment.js";
import OrderRouter from "./routes/order.js";


configDotenv();
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

const PORT = process.env.PORT || 8000;
// const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const FRONTEND_URL = "http://localhost:5173";
const MONGO_URI = process.env.MONGO_URI;
const NODE_ENV = process.env.NODE_ENV || "development";

if (!FRONTEND_URL) {
  throw new Error("FRONTEND_URL is not configured");
}

if (!MONGO_URI) {
  throw new Error("MONGO_URI is not configured");
}

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

app.use(async (req, res, next) => {
  try {
    await connectMongoDB(MONGO_URI);
    next();
  } catch (error) {
    console.error("MongoDB readiness error:", error);

    return res.status(503).json({
      success: false,
      message: "Database is temporarily unavailable.",
    });
  }
});

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "NORTH STAR backend is running",
    environment: NODE_ENV,
  });
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use("/api/auth", UserRouter);
app.use("/api/products", ProductRouter);
app.use("/api/payment", PaymentRouter);
app.use("/api/orders", OrderRouter);

app.listen(PORT, () => {
  console.log(`NORTH STAR backend running on port ${PORT}`);
});
