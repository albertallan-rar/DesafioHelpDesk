import { Router } from "express";
import { AdminsController } from "../controllers/admins-controller";
import { authMiddleware } from "../middleware/authmidle";

const adminsRoutes = Router();
const adminsController = new AdminsController();

adminsRoutes.get("/", authMiddleware, adminsController.index);

export { adminsRoutes };
