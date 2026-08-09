import { catchAsync } from '@/utils/catchAsync';
import { RolePermissionServices } from './role-permission.service';
import { sendResponse } from '@/utils/response';
import { StatusCodes } from 'http-status-codes';

/* ============================================================
    GET PERMISSIONS
   ============================================================ */
const getPermissions = catchAsync(async (req, res) => {
    const result = await RolePermissionServices.getPermissions(req.user);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Permissions fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET ROLES
   ============================================================ */
const getRoles = catchAsync(async (_req, res) => {
    const result = await RolePermissionServices.getRoles();
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Roles fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET ROLE BY ID
   ============================================================ */
const getRoleById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await RolePermissionServices.getRoleById(id as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Role fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET USER ROLES
   ============================================================ */
const getUserRoles = catchAsync(async (req, res) => {
    const { userID } = req.params;
    const result = await RolePermissionServices.getUserRoles(userID as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User roles fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET ROLE USERS
   ============================================================ */
const getRoleUsers = catchAsync(async (req, res) => {
    const { roleID } = req.params;
    const result = await RolePermissionServices.getRoleUsers(roleID as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Role users fetched successfully',
        data: result,
    });
});

/* ============================================================
    CREATE ROLE
   ============================================================ */
const createRole = catchAsync(async (req, res) => {
    const result = await RolePermissionServices.createRole(req.body);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Role created successfully',
        data: result,
    });
});

/* ============================================================
    UPDATE ROLE
   ============================================================ */
const updateRole = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await RolePermissionServices.updateRole(
        id as string,
        req.body,
    );
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Role updated successfully',
        data: result,
    });
});

/* ============================================================
    DELETE ROLE
   ============================================================ */
const deleteRole = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await RolePermissionServices.deleteRole(id as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Role deleted successfully',
        data: result,
    });
});

/* ============================================================
    CREATE PERMISSION
   ============================================================ */
const createPermission = catchAsync(async (req, res) => {
    const result = await RolePermissionServices.createPermission(req.body);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Permission created successfully',
        data: result,
    });
});

/* ============================================================
    UPDATE PERMISSION
   ============================================================ */
const updatePermission = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await RolePermissionServices.updatePermission(
        id as string,
        req.body,
    );
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Permission updated successfully',
        data: result,
    });
});

/* ============================================================
    DELETE PERMISSION
   ============================================================ */
const deletePermission = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await RolePermissionServices.deletePermission(id as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Permission deleted successfully',
        data: result,
    });
});

/* ============================================================
    ASSIGN ROLE TO USER
   ============================================================ */
const assignRoleToUser = catchAsync(async (req, res) => {
    const result = await RolePermissionServices.assignRoleToUser(req.body);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Role assigned successfully',
        data: result,
    });
});

export const RolePermissionControllers = {
    getPermissions,
    getRoles,
    getRoleById,
    getUserRoles,
    getRoleUsers,
    createRole,
    updateRole,
    deleteRole,
    createPermission,
    updatePermission,
    deletePermission,
    assignRoleToUser,
};
