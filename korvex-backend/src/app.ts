import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import morgan from "morgan";
import helmet from "helmet";
//import eploreRoutes from "./routes/explore.routes";
import assistantRoutes from "./routes/assistant.routes";
//import { Router } from "express";
import { errorMiddleware } from "./middleware/error.middleware";
import exploreRoutes from "./routes/explore.routes";
import uploadsRoutes from "./routes/uploads.routes"


const app = express();
app.use(morgan("dev"));
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/explore", exploreRoutes);
app.use("/assistant", assistantRoutes);
app.use("/uploads", uploadsRoutes);

app.use(errorMiddleware);

export default app;
