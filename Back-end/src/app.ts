import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import type { Request, Response, NextFunction } from 'express';
import { globalErrorHandler } from "./middlewares/error.middleware.js";
import { AppError } from './utils/AppError.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

import authRouter from "./routes/auth.routes.js";
app.use("/api/v1/auth", authRouter);

import projectRouter from "./routes/project.route.js";
app.use("/api/v1/project", projectRouter);

import invitationtRouter from "./routes/invitation.route.js";
app.use("/api/v1/invitation", invitationtRouter);

app.use((req: Request, res: Response, next: NextFunction): void => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));

})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

app.use(globalErrorHandler)