import type { Request, Response } from 'express';
import { ApiResponse } from '../interfaces/respons.interface.js';
import { createUser, loginUser } from '../services/auth.service.js';
import userRepo from "../repositories/user.repository.js";
import jwt from "jsonwebtoken";
import { generateRefreshToken, generateToken } from "../utils/jwt.js";
import dotenv from "dotenv"
dotenv.config()
import { asyncHandler } from "../utils/asyncHandler.js"
import { AppError } from "../utils/AppError.js";

export const register = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {

    const result = await createUser(req.body);

    if (result.status === "fail") {
        throw new AppError(result.message, result.code!);
    }
    const refreshToken = generateRefreshToken({
        id: result.data!.id
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(201).json(result)
})

export const login = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const result = await loginUser(req.body)

    if (result.status === "fail") {
        throw new AppError(result.message, result.code!);
    }

    const refreshToken = generateRefreshToken({
        id: result.data!.id
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json(result)
})

export const refreshToken = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const token = req.cookies?.refreshToken;

    if (!token) {
        throw new AppError("refresh token is required", 400);
    }

    const decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET!
    )

    if (typeof decoded === 'string' || !decoded.id) {
        throw new AppError("Invalid refresh token", 401);
    }

    const user = await userRepo.findUserByID(decoded.id);

    if (!user) {
        throw new AppError("User no longer exists", 401);
    }

    const accessToken = generateToken({
        id: user.id,
        username: user.username,
        email: user.email
    })

    const refreshToken = generateRefreshToken({
        id: user.id
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
        status: "success",
        message: "refresh token is created successfully",
        data: {
            accessToken
        }
    })

})

export const logout = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const token = req.cookies?.refreshToken;

    if (!token) {
        throw new AppError("refresh token is required", 400);
    }

    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        status: "success",
        message: "Logged out successfully"
    });
})
