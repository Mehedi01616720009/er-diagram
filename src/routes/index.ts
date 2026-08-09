import { ApiKeyRoutes } from '@/modules/api-key/api-key.route';
import { AuthRoutes } from '@/modules/auth/auth.route';
import { BillingRoutes } from '@/modules/billing/billing.route';
import { DocExtractorRoutes } from '@/modules/doc-extractor/doc-extractor.route';
import { PlanRoutes } from '@/modules/plan/plan.route';
import { ProductRoutes } from '@/modules/product/product.route';
import { RolePermissionRoutes } from '@/modules/role-permission/role-permission.route';
import { SubscriptionRoutes } from '@/modules/subscription/subscription.route';
import { UserRoutes } from '@/modules/user/user.route';
import { Limiter } from '@/middlewares/Limiter';
import { Router, type RequestHandler } from 'express';

// route initialization
const router: Router = Router();

type TRoute = {
    path: string;
    route: Router;
    middlewares?: RequestHandler[];
};

// routes data
const routes: TRoute[] = [
    {
        path: '/api-keys',
        route: ApiKeyRoutes,
    },
    {
        path: '/auth',
        route: AuthRoutes,
    },
    {
        path: '/billings',
        route: BillingRoutes,
    },
    {
        path: '/doc-extractor',
        route: DocExtractorRoutes,
        middlewares: [Limiter],
    },
    {
        path: '/plans',
        route: PlanRoutes,
    },
    {
        path: '/products',
        route: ProductRoutes,
    },
    {
        path: '/role-permissions',
        route: RolePermissionRoutes,
    },
    {
        path: '/subscriptions',
        route: SubscriptionRoutes,
    },
    {
        path: '/users',
        route: UserRoutes,
    },
];

// routes execution
routes.forEach(route =>
    router.use(route.path, ...(route.middlewares || []), route.route),
);

export default router;
