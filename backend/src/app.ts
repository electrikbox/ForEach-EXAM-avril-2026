import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { setupSwagger } from "./utils/swagger";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

setupSwagger(app);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Sportify Pro API", docs: "/api-docs" });
});

export default app;
