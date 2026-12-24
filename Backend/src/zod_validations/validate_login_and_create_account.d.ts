import * as z from "zod";
declare const createAccountValidator: z.ZodObject<{
    username: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strict>;
declare const loginValidator: z.ZodObject<{
    username: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
type createAccountDto = z.infer<typeof createAccountValidator>;
type loginDto = z.infer<typeof loginValidator>;
export type { createAccountDto, loginDto };
export { createAccountValidator, loginValidator };
export default createAccountValidator;
//# sourceMappingURL=validate_login_and_create_account.d.ts.map