import { Invitation } from "../interfaces/invitation.interface.js";
import invitationRepo from "../repositories/invitation.repositroy.js";
import userRepo from "../repositories/user.repository.js";
import projectRepo from "../repositories/project.repositroy.js";
import pool from "../db/pool.js";
import { Member } from "../interfaces/member.interface.js";
import getOrSet from "../utils/cacheHelper.js";
import { cacheKeys } from "../cache/keys.js"


export const createInvitation = async (data: Invitation, userId: string, userEmail: string) => {

    const normalizeEmail = (email: string) => email.trim().toLowerCase();

    if (normalizeEmail(data.email) === normalizeEmail(userEmail)) {
        return {
            status: "fail",
            message: "cannot send invitation to yourself!",
            code: 400
        }
    }

    const isAdmin = await invitationRepo.checkAdmin(data.projectId, userId)

    if (!isAdmin) {
        return {
            status: "fail",
            message: "can only admins or owner send invitations",
            code: 403
        }
    }

    const exsitsEmail = await userRepo.findUserByEmail(data.email);

    if (!exsitsEmail) {
        return {
            status: "fail",
            message: "email not found",
            code: 404
        }
    }

    const [isMember, hasPendingInvitation] = await Promise.all([
        projectRepo.isProjectMember(data.projectId, exsitsEmail.id),
        invitationRepo.hasPendingInvitation(data.projectId, data.email),
    ]);

    if (isMember) {
        return {
            status: "fail",
            message: "the user is already member in project",
            code: 409
        }
    }


    if (hasPendingInvitation) {
        return {
            status: "fail",
            message: "the invitation already sended",
            code: 409
        }
    }

    const invitation = await invitationRepo.createInvitation(data);

    if (!invitation) {
        return {
            status: "fail",
            message: "Something went error",
            code: 500
        }
    }

    return invitation;
}

export const selectInvitations = async (projectId: string, userId: string) => {
    const isAdmin = await invitationRepo.checkAdmin(projectId, userId);
    const key = cacheKeys.projectInvitations(projectId);
    if (!isAdmin) {
        return {
            status: "fail",
            message: "only admins or owners can view invitations",
            code: 403
        }
    }

    const invitations = await getOrSet(
        key,
        () => invitationRepo.selectByProject(projectId),
    )
    return {
        status: "success",
        message: "invitations fatched successfully",
        data: invitations,
        code: 200
    }
}


export const selectInvitation = async (projectId: string, userId: string, invitationId: string) => {
    const isAdmin = await invitationRepo.checkAdmin(projectId, userId);

    if (!isAdmin) {
        return {
            status: "fail",
            message: "only admins or owners can view invitations",
            code: 403
        }
    }

    const invitation = await invitationRepo.selectInvitation(projectId, invitationId);

    if (!invitation) {
        return {
            status: "success",
            message: "no invitations sended",
            code: 200
        }
    }

    return {
        status: "success",
        message: "invitation fatched successfully",
        data: invitation,
        code: 200
    }
}

export const revokInvitation = async (projectId: string, userId: string, invitationId: string) => {
    const isAdmin = await invitationRepo.checkAdmin(projectId, userId);

    if (!isAdmin) {
        return {
            status: "fail",
            message: "only admins or owners can revok invitations",
            code: 403
        }
    }

    const invitation = await invitationRepo.selectInvitation(projectId, invitationId);

    if (!invitation) {
        return {
            status: "fail",
            message: "not found invation",
            code: 404
        }
    }

    const revokInvitation = await invitationRepo.adminRevok(projectId, invitationId);

    if (!revokInvitation) {
        return {
            status: "fail",
            message: 'Something went error',
            code: 500
        }
    }

    return {
        status: "successfully",
        message: "invitation revoked successfully",
        code: 200
    }

}

export const acceptInvitation = async (email: string, invitationId: string, userId: string) => {
    const userEmail = email as string;
    const invitation_id = invitationId as string;
    const user_id = userId as string;
    const client = await pool.connect();
    let destroyClient = false;

    const checkInvitation = await invitationRepo.userInvitation(email);

    if (!checkInvitation) {
        return {
            status: "fail",
            message: "invitation not found",
            code: 404
        }
    }
    try {
        await client.query("BEGIN");

        const memberData: Member = {
            userId: user_id,
            projectId: checkInvitation.project_id,
            role: checkInvitation.role
        }

        const addMember = await projectRepo.addMember(client, memberData);

        if (!addMember) {
            await client.query("ROLLBACK")
            return {
                status: "fail",
                message: "Something went error",
                code: 500
            }
        }

        const changeStatus = await invitationRepo.acceptInvitation(client, userEmail, invitation_id);

        if (!changeStatus) {
            await client.query("ROLLBACK")
            return {
                status: "fail",
                message: "Something went error",
                code: 500
            }
        }

        await client.query("COMMIT")

        return {
            status: "success",
            message: "accepted invitation successflly"
        }

    } catch (err) {
        try {
            await client.query("ROLLBACK");

        } catch (rollbackErr) {
            destroyClient = true;
            console.error("ROLLBACK failed:", rollbackErr);
        }
    }
    finally {
        client.release()
    }


}