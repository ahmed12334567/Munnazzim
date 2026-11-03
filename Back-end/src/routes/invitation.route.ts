import { Router } from "express";
import { addInvitation, invitations } from "../controllers/invitation.controller.js";
import { handleValidation } from "../validators/handleValidationErrors.js";
import { createInvitation } from "../validators/invitation.validator.js";
import { isUUID } from "../validators/uuid.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js"
const router = Router();

router.post("/:project_id", authenticate, createInvitation, handleValidation, addInvitation);
router.get("/:project_id", authenticate, isUUID, handleValidation, invitations);


export default router;