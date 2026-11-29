import cors from "cors";
import express from "express";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));
app.get("/", (req, res) => {
  res.status(200).send("Gather backend is running!");
});
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

app.use((error, _request, response, _next) => {
  if (!error.status || error.status >= 500) console.error("Request failed:", error);
  response.status(error.status || 500).json({
    error: error.status ? error.message : "An unexpected server error occurred.",
  });
});

export default app;
