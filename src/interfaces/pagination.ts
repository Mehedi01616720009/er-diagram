export interface IPaginationOptions {
    page?: number | string;
    limit?: number | string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    cursor?: string;
}

export interface IFilterOptions {
    [key: string]: unknown;
}

export interface ISearchOptions {
    search?: string;
}

export interface IOptions {
    fields?: string[] | string;
    expand?: string[] | string;
}

export interface IPagination {
    page: number;
    limit: number;
    totalDocs: number;
    totalPages: number;
    hasNextPage: boolean;
    nextCursor?: string | null;
}
