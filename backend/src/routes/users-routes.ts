import { Router } from "express";
import { UsersController } from "../controllers/users-controller";
import { userRoles } from "../generated/prisma/enums.js";
import { authMiddleware } from "../middleware/authmidle";
import { authorizeRoles } from "../middleware/authorize-role";

const customerRoutes = Router();
const usersController = new UsersController();

// Cadastro público usado pela tela de login. A role é sempre definida como USER.
customerRoutes.post("/", usersController.create);

customerRoutes.use(authMiddleware, authorizeRoles(userRoles.ADMIN));
customerRoutes.get("/", usersController.index);
customerRoutes.get("/:id", usersController.show);
customerRoutes.put("/:id", usersController.update);
customerRoutes.delete("/:id", usersController.delete);

export { customerRoutes };
