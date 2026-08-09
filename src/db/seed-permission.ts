import { prisma } from '@/lib/prisma';
import PERMISSION from '@/constants/permissions';

interface PermissionEntry {
    name: string;
    group: string;
    label: string;
}

/**
 * Extracts all permission strings with their group name.
 * The immediate top-level key (USER, ROLE, PERMISSION) is the group.
 */
const extractPermissions = (
    obj: Record<string, any>,
    group: string,
): PermissionEntry[] => {
    const entries: PermissionEntry[] = [];
    for (const key in obj) {
        if (typeof obj[key] === 'string') {
            entries.push({
                name: obj[key],
                group,
                label: formatLabel(obj[key]),
            });
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            entries.push(...extractPermissions(obj[key], group));
        }
    }
    return entries;
};

const formatLabel = (perm: string): string => {
    return perm
        .split(':')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
};

export const seedPermission = async () => {
    try {
        console.log('🌱 Seeding permissions and Super Admin role...');

        // Truncate Permission table
        await prisma.permission.deleteMany();
        console.log('🗑️  Truncated Permission table.');

        // Extract all permissions with group from PERMISSION constant
        const allPermissions: PermissionEntry[] = [];
        for (const groupKey in PERMISSION) {
            const group = groupKey.toLowerCase();
            allPermissions.push(
                ...extractPermissions(
                    PERMISSION[groupKey as keyof typeof PERMISSION] as Record<
                        string,
                        any
                    >,
                    group,
                ),
            );
        }

        // Seed all permissions
        await prisma.permission.createMany({
            data: allPermissions.map(p => ({
                name: p.name,
                label: p.label,
                group: p.group,
                description: `Permission for ${p.name}`,
            })),
        });
        console.log(`✅ Seeded ${allPermissions.length} permissions.`);

        // Upsert Super Admin role
        const superAdminRole = await prisma.role.upsert({
            where: { name: 'Super Admin' },
            update: {
                permissions: [],
            },
            create: {
                name: 'Super Admin',
                description: 'Super Admin role with full system permissions',
                isSystem: true,
                permissions: [],
            },
        });
        console.log(`✅ Super Admin role ready with ID: ${superAdminRole.id}`);

        return superAdminRole;
    } catch (error) {
        console.error('❌ Error seeding permissions:', error);
        throw error;
    }
};

if (process.argv[1] && process.argv[1].includes('seed-permission')) {
    seedPermission()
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
