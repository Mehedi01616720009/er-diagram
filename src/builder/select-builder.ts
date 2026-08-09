export const buildSelectClause = (
    fieldsList: string[],
): Record<string, unknown> => {
    return (fieldsList as string[]).reduce(
        (acc: Record<string, unknown>, field: string) => {
            acc[field] = true;
            return acc;
        },
        {} as Record<string, unknown>,
    );
};
