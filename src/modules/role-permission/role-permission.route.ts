import { Router } from 'express';
import { Validate } from '@/middlewares/Validate';
import { Can } from '@/middlewares/Can';
import PERMISSION from '@/constants/permissions';
import { RolePermissionControllers } from './role-permission.controller';
import { RolePermissionValidations } from './role-permission.validation';

const router: Router = Router();

// get permissions
router.get(
    '/permissions',
    Can(PERMISSION.PERMISSION.READ),
    RolePermissionControllers.getPermissions,
);

// get roles
router.get(
    '/roles',
    Can(PERMISSION.ROLE.READ.ALL),
    RolePermissionControllers.getRoles,
);

// get role by id
router.get(
    '/roles/:id',
    Can(PERMISSION.ROLE.READ.BY_ID),
    RolePermissionControllers.getRoleById,
);

// get user roles
router.get(
    '/users/:userID/roles',
    Can(PERMISSION.ROLE.READ.USER_ROLES),
    RolePermissionControllers.getUserRoles,
);

// get role users
router.get(
    '/roles/:roleID/users',
    Can(PERMISSION.ROLE.READ.ROLE_USERS),
    RolePermissionControllers.getRoleUsers,
);

// create role
router.post(
    '/roles',
    Can(PERMISSION.ROLE.CREATE),
    Validate(RolePermissionValidations.createRoleValidation),
    RolePermissionControllers.createRole,
);

// update role
router.patch(
    '/roles/:id',
    Can(PERMISSION.ROLE.UPDATE),
    Validate(RolePermissionValidations.updateRoleValidation),
    RolePermissionControllers.updateRole,
);

// delete role
router.delete(
    '/roles/:id',
    Can(PERMISSION.ROLE.DELETE),
    RolePermissionControllers.deleteRole,
);

// create permission
router.post(
    '/permissions',
    Can(PERMISSION.PERMISSION.CREATE),
    Validate(RolePermissionValidations.createPermissionValidation),
    RolePermissionControllers.createPermission,
);

// update permission
router.patch(
    '/permissions/:id',
    Can(PERMISSION.PERMISSION.UPDATE),
    Validate(RolePermissionValidations.updatePermissionValidation),
    RolePermissionControllers.updatePermission,
);

// delete permission
router.delete(
    '/permissions/:id',
    Can(PERMISSION.PERMISSION.DELETE),
    RolePermissionControllers.deletePermission,
);

// assign role to user
router.post(
    '/assign-role',
    Can(PERMISSION.ROLE.CREATE),
    Validate(RolePermissionValidations.createUserRoleValidation),
    RolePermissionControllers.assignRoleToUser,
);

export const RolePermissionRoutes = router;
