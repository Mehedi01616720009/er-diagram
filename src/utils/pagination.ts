import type { IPaginationOptions } from '@/interfaces/pagination';

export interface IGetPaginateResult {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    cursor?: string;
}

export const getPaginate = (
    options: IPaginationOptions = {},
): IGetPaginateResult => {
    const page = Number(options.page) || 1;
    const limit = Number(options.limit) || 30;
    const sortBy = options.sortBy || 'createdAt';
    const sortOrder = (options.sortOrder as 'asc' | 'desc') || 'desc';
    const cursor = options.cursor;

    const result: IGetPaginateResult = {
        page,
        limit,
        sortBy,
        sortOrder,
    };

    if (cursor) {
        result.cursor = cursor;
    }

    return result;
};
