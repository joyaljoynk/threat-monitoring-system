import express from "express";
import { connectToDatabase } from "./db/connectinToDatabase.js";
import dotenv from "dotenv";
import authRoutes from "./routes/auth-route.js";
import cookieParser from "cookie-parser";
import cors from "cors";   // add cors

dotenv.config();

const app = express();

//  Enable CORS for frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173", //  frontend URL
    credentials: true, // allow cookies and authorization headers
  })
);

app.use(express.json());
app.use(cookieParser());

// Test route
app.get("/", (req, res) => {
  res.send("Hello World");
});

// DB connection
connectToDatabase();

// Routes
app.use("/api/auth", authRoutes);
app.use("/uploads", express.static("uploads"));

// Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});
