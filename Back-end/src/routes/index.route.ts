import { Router } from "express";
const router = Router();

import authRouter from "./auth.routes.js";
import projectRouter from "./project.route.js";
import invitationRouter from "./invitation.route.js";

router.use("/auth", authRouter);
router.use("/project", projectRouter);
router.use("/invitation", invitationRouter);

export default router