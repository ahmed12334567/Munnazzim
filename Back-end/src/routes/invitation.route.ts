import { Router } from "express";
import { addInvitation, invitations, invitation, revokeInvitation } from "../controllers/invitation.controller.js";
import { handleValidation } from "../validators/handleValidationErrors.js";
import { createInvitation } from "../validators/invitation.validator.js";
import validUUID from "../validators/uuid.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js"
const router = Router();

router.post("/:project_id", authenticate,
    createInvitation, handleValidation, addInvitation);
    
router.get("/:project_id", authenticate,
    validUUID("project_id"), handleValidation, invitations);

router.get("/:project_id/:invitation_id", authenticate,
    validUUID("project_id"), validUUID("invitation_id"), handleValidation, invitation);

router.patch("/:project_id/:invitation_id", authenticate,
    validUUID("project_id"), validUUID("invitation_id"), handleValidation, revokeInvitation);


export default router;