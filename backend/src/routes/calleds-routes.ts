import { Router } from "express";
import { CalledsController } from "../controllers/calleds-controller";
import { userRoles } from "../generated/prisma/enums.js";
import { authMiddleware } from "../middleware/authmidle";
import { authorizeRoles } from "../middleware/authorize-role";

const calledsRoutes = Router();
const calledsController = new CalledsController();

calledsRoutes.use(authMiddleware, authorizeRoles(userRoles.USER));
calledsRoutes.get("/", calledsController.index);
calledsRoutes.get("/:id", calledsController.show);
calledsRoutes.post("/", calledsController.create);

export { calledsRoutes };
