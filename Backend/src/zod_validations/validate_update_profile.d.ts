import * as z from "zod";
declare const updateProfileValidator: z.ZodObject<{
    username: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    id: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    role: z.ZodOptional<z.ZodNumber>;
    account_status: z.ZodOptional<z.ZodEnum<{
        active: "active";
        suspended: "suspended";
    }>>;
}, z.core.$strict>;
type updateProfileDto = z.infer<typeof updateProfileValidator>;
export type { updateProfileDto };
export default updateProfileValidator;
//# sourceMappingURL=validate_update_profile.d.ts.map