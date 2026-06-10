import { Router } from "express";
import { CalledsController } from "../controllers/calleds-controller";
import { userRoles } from "../generated/prisma/enums.js";
import { authMiddleware } from "../middleware/authmidle";
import { authorizeRoles } from "../middleware/authorize-role";

const adminCalledsRoutes = Router();
const calledsController = new CalledsController();

adminCalledsRoutes.use(authMiddleware, authorizeRoles(userRoles.ADMIN));
adminCalledsRoutes.get("/", calledsController.adminIndex);
adminCalledsRoutes.get("/:id", calledsController.adminShow);

export { adminCalledsRoutes };
