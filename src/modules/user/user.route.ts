import { Router } from 'express';
import { UserControllers } from './user.controller';
import { Upload } from '@/middlewares/Upload';
import { UserValidations } from './user.validation';
import { Validate } from '@/middlewares/Validate';
import { Can } from '@/middlewares/Can';
import PERMISSION from '@/constants/permissions';
import { ParseBody } from '@/middlewares/ParseBody';

const router: Router = Router();

// get all users
router.get(
    '/',
    Can(PERMISSION.USER.READ.ALL),
    Validate(UserValidations.getUsersSchema),
    UserControllers.getUsers,
);

// get me
router.get('/me', Can(PERMISSION.USER.READ.ME), UserControllers.getMe);

// get by id
router.get(
    '/:id',
    Can(PERMISSION.USER.READ.BY_ID),
    Validate(UserValidations.getUserSchema),
    UserControllers.getUserById,
);

// get by identifier
router.get(
    '/by-identifier/:identifier',
    Can(PERMISSION.USER.READ.BY_IDENTIFIER),
    Validate(UserValidations.getUserByEmailOrUsernameSchema),
    UserControllers.getUserByEmailOrUsername,
);

// create user
router.post(
    '/',
    Can(PERMISSION.USER.CREATE),
    Upload.single('image'),
    ParseBody,
    Validate(UserValidations.createUserSchema),
    UserControllers.createUser,
);

// update me
router.patch(
    '/me',
    Can(PERMISSION.USER.UPDATE.ME),
    Upload.single('image'),
    ParseBody,
    Validate(UserValidations.updateMeSchema),
    UserControllers.updateMe,
);

// update other
router.patch(
    '/:id',
    Can(PERMISSION.USER.UPDATE.OTHER),
    Upload.single('image'),
    ParseBody,
    Validate(UserValidations.updateUserSchema),
    UserControllers.updateUser,
);

// delete user
router.delete(
    '/:id',
    Can(PERMISSION.USER.DELETE.SOFT),
    Validate(UserValidations.deleteOrRestoreUserSchema),
    UserControllers.deleteUser,
);

// restore user
router.patch(
    '/:id/restore',
    Can(PERMISSION.USER.DELETE.RESTORE),
    Validate(UserValidations.deleteOrRestoreUserSchema),
    UserControllers.restoreUser,
);

export const UserRoutes = router;
