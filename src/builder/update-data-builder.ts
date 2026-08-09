export const buildUpdateData = <T extends {}>(
    prevData: T,
    payload: T,
    fields: string[],
) => {
    const updatedData: Partial<T> = {};
    fields.forEach(field => {
        if (
            payload[field as keyof T] !== undefined &&
            payload[field as keyof T] !== prevData[field as keyof T]
        ) {
            updatedData[field as keyof T] = payload[field as keyof T];
        }
    });
    return updatedData;
};
