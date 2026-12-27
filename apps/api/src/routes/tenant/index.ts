import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { inventoryRouter } from "./inventory.routes.js";
import { overviewRouter } from "./overview.routes.js";
import { profileRouter } from "./profile.routes.js";
import { publishingRouter } from "./publishing.routes.js";

/** Everything under /api/tenants/:tenantId requires auth + an active membership (checked per route). */
export const tenantRouter = Router({ mergeParams: true });
tenantRouter.use(requireAuth);
tenantRouter.use(overviewRouter);
tenantRouter.use(profileRouter);
tenantRouter.use(inventoryRouter);
tenantRouter.use(publishingRouter);
