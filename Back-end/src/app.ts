import express from "express";
import cookieParser from "cookie-parser";
import type { Request, Response, NextFunction } from 'express';
import { globalErrorHandler } from "./middlewares/error.middleware.js";
import { AppError } from './utils/AppError.js';
import router from "./routes/index.route.js";


const app = express();


app.use(express.json());
app.use(cookieParser());

app.use("/api/v1", router);

app.use((req: Request, res: Response, next: NextFunction): void => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));

})



app.use(globalErrorHandler)

export default app