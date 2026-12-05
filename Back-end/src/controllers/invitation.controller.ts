import type { Request, Response } from 'express';
import { ApiResponse } from '../interfaces/respons.interface.js';
import { createInvitation, selectInvitations, selectInvitation, revokInvitation } from "../services/invitation.service.js";
import { Invitation } from '../interfaces/invitation.interface.js';
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const addInvitation = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const userId = req.user?.id as string
    const userEmail = req.user?.email as string
    const projectId = req.params.project_id as string
    const { email, role } = req.body

    const invitationData: Invitation = {
        projectId: projectId,
        invitedBy: userId,
        email: email,
        role: role
    }

    const result = await createInvitation(invitationData, userId, userEmail);

    if ("status" in result && result.status === "fail") {
        throw new AppError(result.message, result.code);
    }

    return res.status(201).json({
        status: "success",
        message: "The invitation has been sent successfully; awaiting the user's response."
    })
})

export const invitations = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const userId = req.user?.id as string;
    const projectId = req.params.project_id as string;

    const result = await selectInvitations(projectId, userId);

    if (result.status === "fail") {
        throw new AppError(result.message, result.code);
    }

    const { code, ...body } = result;
    return res.status(code).json(body);
})

export const invitation = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const userId = req.user?.id as string;
    const projectId = req.params.project_id as string;
    const invitationId = req.params.invitation_id as string;

    const result = await selectInvitation(projectId, userId, invitationId);

    if (result.status === "fail") {
        throw new AppError(result.message, result.code);
    }

    const { code, ...body } = result;
    return res.status(code).json(body);
})

export const revokeInvitation = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const userId = req.user?.id as string;
    const projectId = req.params.project_id as string;
    const invitationId = req.params.invitation_id as string;

    const result = await revokInvitation(projectId, userId, invitationId);

    if (result.status === "fail") {
        throw new AppError(result.message, result.code);
    }

    const { code, ...body } = result;
    return res.status(code).json(body);
})