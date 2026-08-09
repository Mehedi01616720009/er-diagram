import crypto from "crypto";

export const createSecret = (length: number) => {
    return crypto.randomBytes(length).toString("hex");
};
