import * as z from "zod";
import {
  emailValidator,
  passwordValidator,
  usernameValidator,
} from "./zod_validautils.js";

const updateProfileValidator = z.strictObject({
  username: usernameValidator,
  email: emailValidator,
  password: passwordValidator,
  id: z.number().nullable().optional(),
});

type updateProfileDto = z.infer<typeof updateProfileValidator>;

export type { updateProfileDto };

export default updateProfileValidator;
