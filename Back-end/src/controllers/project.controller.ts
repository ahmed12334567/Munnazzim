import type { Request, Response } from 'express';
import { ApiResponse } from '../interfaces/respons.interface.js';
import { createProject, getUserProjects } from "../services/project.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const addProject = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const userId = req.user?.id;

    if (!userId) {
        throw new AppError("Unauthorized", 401);
    }

    const result = await createProject(req.body, userId);

    if (!result) {
        throw new AppError("Server Error", 500);
    }

    return res.status(201).json({
        status: "success",
        message: "created project with successfully",
        data: {
            result
        }
    })
})

export const project = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const userId = req.user?.id as string;

    if (!userId) {
        throw new AppError("Unauthorized", 401);
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const projects = await getUserProjects(userId, limit, offset);

    return res.status(200).json({
        status: "success",
        message: "projects fetched successfully",
        data: { projects },
    });
})
