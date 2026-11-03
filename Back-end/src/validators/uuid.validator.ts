import { param } from "express-validator";

export const isUUID = [
    param("project_id")
        .isUUID(4).withMessage("project id must be a uuid").bail()
]