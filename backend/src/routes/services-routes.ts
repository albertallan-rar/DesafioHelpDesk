import { Router } from "express";
import { ServicesController } from "../controllers/services-controller";
import { userRoles } from "../generated/prisma/enums.js";
import { authMiddleware } from "../middleware/authmidle";
import { authorizeRoles } from "../middleware/authorize-role";

const servicesRoutes = Router();
const servicesController = new ServicesController();

servicesRoutes.get("/available", authMiddleware, servicesController.available);
servicesRoutes.use(authMiddleware, authorizeRoles(userRoles.ADMIN));
servicesRoutes.get("/", servicesController.index);
servicesRoutes.get("/:id", servicesController.show);
servicesRoutes.post("/", servicesController.create);
servicesRoutes.put("/:id", servicesController.update);
servicesRoutes.patch("/:id/status", servicesController.updateStatus);
servicesRoutes.delete("/:id", servicesController.delete);

export { servicesRoutes };
