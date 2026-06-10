import { Router } from "express";
import { AuthController } from "../controllers/auth-controller";
import { authMiddleware } from "../middleware/authmidle";

const authRoutes = Router();
const authController = new AuthController();

authRoutes.post("/login", authController.login);
authRoutes.post("/refresh-token", authController.refreshToken);
authRoutes.post("/logout", authMiddleware, authController.logout);
authRoutes.get("/me", authMiddleware, authController.me);
authRoutes.patch("/me", authMiddleware, authController.updateMe);
authRoutes.patch(
  "/change-password",
  authMiddleware,
  authController.changePassword,
);

export { authRoutes };
