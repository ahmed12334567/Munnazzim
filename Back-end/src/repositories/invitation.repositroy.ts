import pool from "../db/pool.js";
import { Invitation } from "../interfaces/invitation.interface.js";
import { PoolClient } from "pg"

const invitation = {
    createInvitation: async (data: Invitation) => {
        const query = `INSERT INTO project_invitations(project_id, invited_by, 
        email, role, expires_at) VALUES($1, $2, $3, $4, NOW() + INTERVAL '7 days')
        RETURNING *;`
        const values = [data.projectId, data.invitedBy, data.email, data.role];
        const result = await pool.query(query, values);
        return result.rows[0];
    },
    checkAdmin: async (projectId: string, adminId: string) => {
        const query = `SELECT 1 FROM project_members 
        WHERE project_id = $1 AND user_id = $2 AND role IN ('admin', 'owner')`;
        const values = [projectId, adminId]
        const result = await pool.query(query, values)
        return result.rows[0]
    },
    hasPendingInvitation: async (projectId: string, email: string) => {
        const query = `SELECT 1 FROM project_invitations
        WHERE project_id = $1 AND email = $2 AND status = 'pending'`
        const values = [projectId, email]
        const result = await pool.query(query, values)
        return result.rows[0]
    },
    selectInvitations: async (projectId: string) => {
        const query = `SELECT id, email, role, status,
        responded_at, created_at,
        invited_by,
        CASE
            WHEN status = 'pending' AND expires_at <= now() THEN 'expired'::invitation_status
            ELSE status 
        END AS current_status,
        expires_at
        FROM project_invitations
        WHERE project_id = $1  
        ORDER BY created_at DESC`;
        const value = [projectId];
        const result = await pool.query(query, value);
        return result.rows;
    },
    selectInvitation: async (projectId: string, invitationId: string) => {
        const query = `SELECT id, email, role, status,
        expires_at, responded_at, created_at,
        invited_by FROM project_invitations
        WHERE project_id = $1 AND id = $2 
         AND expires_at >= now()
         `;
        const values = [projectId, invitationId];
        const result = await pool.query(query, values);
        return result.rows[0];
    },
    adminRevok: async (projectId: string, invitationId: string): Promise<boolean> => {
        const query = `UPDATE project_invitations SET status = 'revoked' 
        WHERE project_id = $1 AND id = $2`
        const values = [projectId, invitationId];
        const result = await pool.query(query, values);
        return result.rowCount ? result.rowCount > 0 : false;
    },
    userInvitation: async (email: string) => {
        const query = `SELECT * FROM project_invitations 
        WHERE email = $1`;
        const value = [email];
        const result = await pool.query(query, value);
        return result.rows[0];
    },
    acceptInvitation: async (client: PoolClient, email: string, invitationId: string) => {
        const query = `UPDATE project_invitations SET status = 'accepted'
        WHERE email = $1 AND id = $2`;
        const values = [email, invitationId]
        const result = await client.query(query, values);
        return result.rowCount ? result.rowCount > 0 : false;
    }
}

export default invitation;