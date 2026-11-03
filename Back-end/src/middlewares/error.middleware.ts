import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError.js';
import dotenv from "dotenv"
dotenv.config()

export const globalErrorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || "fail";

    if (process.env.NODE_ENV === "development") {
        return res.status(err.statusCode).json({
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack
        });
    }

    if (process.env.NODE_ENV === 'production') {

        if (err.isOperational) {
            return res.status(err.statusCode).json({
                status: err.status,
                message: err.message
            });
        }
    } else {
        console.error('ERROR :', err);
        return res.status(500).json({
            status: 'error',
            message: 'Something went very wrong!'
        })
    }
}