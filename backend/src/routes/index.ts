import { Router } from "express";
import { adminsRoutes } from "./admin-routes";
import { authRoutes } from "./auth-routes";
import { customerRoutes } from "./users-routes";
import { technicalRoutes } from "./technical-route";
import { servicesRoutes } from "./services-routes";
import { calledsRoutes } from "./calleds-routes";
import { technicalCalledsRoutes } from "./technical-calleds-routes";
import { adminCalledsRoutes } from "./admin-calleds-routes";

const routes = Router();

routes.use("/admins", adminsRoutes);
routes.use("/auth", authRoutes);
routes.use("/customers", customerRoutes);
routes.use("/technicals", technicalRoutes);
routes.use("/services", servicesRoutes);
routes.use("/calleds", calledsRoutes);
routes.use("/technical-calleds", technicalCalledsRoutes);
routes.use("/admin-calleds", adminCalledsRoutes);

export { routes };
