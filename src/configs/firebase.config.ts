import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import config from '.';

const serviceAccount: ServiceAccount = {
    projectId: config.firebaseAdmin.projectId,
    privateKey: config.firebaseAdmin.privateKey,
    clientEmail: config.firebaseAdmin.clientEmail,
};

const app = initializeApp({
    credential: cert(serviceAccount),
});

export const FirebaseAuth = getAuth(app);
