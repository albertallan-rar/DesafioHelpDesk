import { Router } from "express";
import { TechnicalsController } from "../controllers/technicals-controller";
import { userRoles } from "../generated/prisma/enums.js";
import { authMiddleware } from "../middleware/authmidle";
import { authorizeRoles } from "../middleware/authorize-role";

const technicalRoutes = Router();
const technicalsController = new TechnicalsController();

technicalRoutes.use(authMiddleware, authorizeRoles(userRoles.ADMIN));
technicalRoutes.get("/", technicalsController.index);
technicalRoutes.get("/:id", technicalsController.show);
technicalRoutes.post("/", technicalsController.create);
technicalRoutes.put("/:id", technicalsController.update);
technicalRoutes.delete("/:id", technicalsController.delete);

export { technicalRoutes };
