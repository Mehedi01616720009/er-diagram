import { prisma } from '@/lib/prisma';
import config from '@/configs';
import { seedPermission } from './seed-permission';

export const seedUser = async () => {
    try {
        console.log('🌱 Seeding Super Admin user...');

        let superAdminRole = await prisma.role.findUnique({
            where: { name: 'Super Admin' },
        });

        if (!superAdminRole) {
            superAdminRole = await seedPermission();
        }

        const superAdminData = config.superAdmin;
        const username = superAdminData.email.split('@')[0] || 'superadmin';

        const user = await prisma.user.upsert({
            where: { email: superAdminData.email },
            update: {
                name: superAdminData.name,
                phoneNumberPrefix: superAdminData.phoneNumberPrefix,
                phoneNumber: superAdminData.phoneNumber,
                isVerified: true,
                status: 'Active',
            },
            create: {
                username,
                email: superAdminData.email,
                name: superAdminData.name,
                phoneNumberPrefix: superAdminData.phoneNumberPrefix,
                phoneNumber: superAdminData.phoneNumber,
                isVerified: true,
                status: 'Active',
            },
        });

        await prisma.userRole.upsert({
            where: { userID: user.id },
            update: {
                roleID: superAdminRole.id,
            },
            create: {
                userID: user.id,
                roleID: superAdminRole.id,
            },
        });

        console.log(`✅ Super Admin user seeded successfully!`);
        console.log(`   User ID: ${user.id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${superAdminRole.name}`);
        return user;
    } catch (error) {
        console.error('❌ Error seeding Super Admin user:', error);
        throw error;
    }
};

if (process.argv[1] && process.argv[1].includes('seed-user')) {
    seedUser()
        .then(async () => {
            await prisma.$disconnect();
            process.exit(0);
        })
        .catch(async e => {
            console.error(e);
            await prisma.$disconnect();
            process.exit(1);
        });
}
