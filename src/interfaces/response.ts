export interface IMeta {
    limit: number;
    page: number;
    totalPages: number;
    totalDocs: number;
    hasNextPage: boolean;
    nextCursor?: string | null;
}

export interface IResponse<T> {
    status: number;
    success: boolean;
    message: string;
    meta?: IMeta;
    data: T | null | undefined;
}

export type TErrorMessage = {
    path: string | number;
    message: string;
};

export type TErrorResponse = {
    status: number;
    success: boolean;
    message: string;
    errorMessages: TErrorMessage[];
    stack?: string | null;
};
