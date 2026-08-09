export type TRelationMapper = (value: unknown) => Record<string, unknown>;

export const buildWhereClause = <
    T extends Record<string, unknown> = Record<string, unknown>,
>(
    filterOptions: Record<string, unknown> = {},
    searchOptions: { search?: string } = {},
    searchableFields: string[] = [],
    relationMappers: Record<string, TRelationMapper> = {},
): T => {
    const { search } = searchOptions;

    const whereClause: Record<string, unknown> = {};

    if (filterOptions) {
        Object.entries(filterOptions).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                let parsedValue: unknown = value;
                if (value === 'true') parsedValue = true;
                else if (value === 'false') parsedValue = false;

                if (relationMappers[key]) {
                    Object.assign(
                        whereClause,
                        relationMappers[key](parsedValue),
                    );
                } else {
                    whereClause[key] = parsedValue;
                }
            }
        });
    }

    if (search && searchableFields.length > 0) {
        whereClause.OR = searchableFields.map(field => ({
            [field]: {
                contains: search,
                mode: 'insensitive',
            },
        }));
    }

    return whereClause as T;
};
