import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import api from "./routes/api.js";

const app = express();
app.use(helmet());
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://10.144.2.132:5173"
  ]
}));app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use("/api", api);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error." });
});
const port = process.env.PORT || 5000;


connectDB()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`API server listening on port ${port}`);
    });
  })
  .catch(err => {
    console.error("Startup failed:", err.message);
    process.exit(1);
  });
   
