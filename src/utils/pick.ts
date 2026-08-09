export const pick = <T extends Record<string, unknown>, K extends keyof T>(
    obj: T,
    keys: K[],
): Partial<Pick<T, K>> => {
    const finalObj: Partial<Pick<T, K>> = {};

    for (const key of keys) {
        if (obj && Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];
            if (value !== undefined && value !== null && value !== '') {
                finalObj[key] = value;
            }
        }
    }

    return finalObj;
};
