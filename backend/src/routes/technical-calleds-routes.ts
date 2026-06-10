import { Router } from "express";
import { CalledsController } from "../controllers/calleds-controller";
import { userRoles } from "../generated/prisma/enums.js";
import { authMiddleware } from "../middleware/authmidle";
import { authorizeRoles } from "../middleware/authorize-role";

const technicalCalledsRoutes = Router();
const calledsController = new CalledsController();

technicalCalledsRoutes.use(
  authMiddleware,
  authorizeRoles(userRoles.TECHNICAL),
);
technicalCalledsRoutes.get("/", calledsController.technicalIndex);
technicalCalledsRoutes.get("/:id", calledsController.technicalShow);
technicalCalledsRoutes.patch("/:id/start", calledsController.startService);
technicalCalledsRoutes.patch("/:id/close", calledsController.closeService);
technicalCalledsRoutes.post(
  "/:id/additional-services",
  calledsController.addAdditionalService,
);
technicalCalledsRoutes.delete(
  "/:id/additional-services/:serviceId",
  calledsController.deleteAdditionalService,
);

export { technicalCalledsRoutes };
