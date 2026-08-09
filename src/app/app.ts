import express, {
    type Application,
    type Request,
    type Response,
} from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { StatusCodes } from 'http-status-codes';
import config from '@/configs';
import { createSecret } from '@/utils/secrets';
import { createToken } from '@/utils/jwt';
import router from '@/routes';
import { NotFound } from '@/middlewares/NotFound';
import { GlobalErrorHandler } from '@/middlewares/GlobalErrorHandler';

// initialize express application
const app: Application = express();

// cross origin resources
// app.use(
//     cors({
//         origin: config.origins,
//         credentials: true,
//     }),
// );
app.use(cors());

// cookie parser
app.use(cookieParser());

// express parser
app.use(express.json({ limit: '50mb' }));

// urlencoded parser
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// serve access to files
app.use('/uploads', express.static(path.resolve('./uploads')));

// initial route
app.get('/', (_req: Request, res: Response) => {
    res.status(StatusCodes.OK).json({
        status: StatusCodes.OK,
        success: true,
        message: 'Server is running successfully',
        data: new Date(new Date().getTime() + 6 * 60 * 60 * 1000),
    });
});

// secret generate route
app.get('/secret/:length', (req: Request, res: Response) => {
    res.status(StatusCodes.OK).json({
        status: StatusCodes.OK,
        success: true,
        message: 'Secret has been generated successfully',
        data: createSecret(Number(req.params?.length || 20)),
    });
});

// fake access token generate route
app.get('/fake-access-token', async (_req: Request, res: Response) => {
    res.status(StatusCodes.OK).json({
        status: StatusCodes.OK,
        success: true,
        message: 'Fake access token has been generated successfully',
        data: await createToken(
            {
                userID: '02006534-717f-4eec-88ce-064d583fd4d8',
                role: '01c2e369-a8b7-4dd2-95bd-68d7fd64f268',
            },
            config.jwt.accessSecret,
            86400,
        ),
    });
});

// application routes
app.use('/api/v1', router);

// Global Error Handler
app.use(GlobalErrorHandler);

// not found route
app.use(NotFound);

export default app;
