import { UserServices } from './user.service';
import { StatusCodes } from 'http-status-codes';
import { catchAsync } from '@/utils/catchAsync';
import { sendResponse } from '@/utils/response';
import { pick } from '@/utils/pick';
import { paginationFields } from '@/constants/pagination';
import { userFilterableFields } from './user.constant';
import type {
    IFilterOptions,
    IOptions,
    IPaginationOptions,
    ISearchOptions,
} from '@/interfaces/pagination';

/* ============================================================
    GET USERS
   ============================================================ */
const getUsers = catchAsync(async (req, res) => {
    const paginationOptions = pick(
        req.query,
        paginationFields as unknown as string[],
    ) as IPaginationOptions;
    const filterOptions = pick(
        req.query,
        userFilterableFields,
    ) as IFilterOptions;
    const searchOptions = pick(req.query, ['search']) as ISearchOptions;
    const options = pick(req.query, ['fields', 'expand']) as IOptions;

    const result = await UserServices.getUsers(
        paginationOptions,
        filterOptions,
        searchOptions,
        options,
    );

    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Users fetched successfully',
        meta: result.meta,
        data: result.data,
    });
});

/* ============================================================
    GET ME
   ============================================================ */
const getMe = catchAsync(async (req, res) => {
    const result = await UserServices.getMe(req.user);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET USER BY ID
   ============================================================ */
const getUserById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await UserServices.getUserById(id as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET USER BY EMAIL OR USERNAME
   ============================================================ */
const getUserByEmailOrUsername = catchAsync(async (req, res) => {
    const { identifier } = req.params;
    const result = await UserServices.getUserByEmailOrUsername(
        identifier as string,
    );
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User fetched successfully',
        data: result,
    });
});

/* ============================================================
    CREATE USER
   ============================================================ */
const createUser = catchAsync(async (req, res) => {
    const result = await UserServices.createUser(req.body, req.file);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User created successfully',
        data: result,
    });
});

/* ============================================================
    UPDATE ME
   ============================================================ */
const updateMe = catchAsync(async (req, res) => {
    const result = await UserServices.updateMe(req.user, req.body, req.file);

    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User updated successfully',
        data: result,
    });
});

/* ============================================================
    UPDATE USER
   ============================================================ */
const updateUser = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await UserServices.updateUser(
        id as string,
        req.body,
        req.file,
    );

    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User updated successfully',
        data: result,
    });
});

/* ============================================================
    DELETE USER
   ============================================================ */
const deleteUser = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await UserServices.deleteUser(id as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User deleted successfully',
        data: result,
    });
});

/* ============================================================
    RESTORE USER
   ============================================================ */
const restoreUser = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await UserServices.restoreUser(id as string);
    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'User restored successfully',
        data: result,
    });
});

export const UserControllers = {
    getUsers,
    getMe,
    getUserById,
    getUserByEmailOrUsername,
    createUser,
    updateMe,
    updateUser,
    deleteUser,
    restoreUser,
};
