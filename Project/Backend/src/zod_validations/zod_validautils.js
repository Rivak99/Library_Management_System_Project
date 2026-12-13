import * as z from "zod";
const usernameValidator = z.string().min(3).max(20);
const passwordValidator = z.string().min(5).max(15);
const emailValidator = z
    .string()
    .min(10)
    .max(30)
    .refine((val) => val.includes("@") && val.includes("."), {
    message: "Invalid email",
});
export { usernameValidator, passwordValidator, emailValidator };
//# sourceMappingURL=zod_validautils.js.map