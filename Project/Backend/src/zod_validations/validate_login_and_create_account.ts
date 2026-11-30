import * as z from "zod";
import {
  usernameValidator,
  passwordValidator,
  emailValidator,
} from "./zod_validautils.js";

const createAccountValidator = z.strictObject({
  username: usernameValidator,
  email: emailValidator,
  password: passwordValidator,
});

const loginValidator = z.object({
  username: usernameValidator,
  password: passwordValidator,
});

type createAccountDto = z.infer<typeof createAccountValidator>;
type loginDto = z.infer<typeof loginValidator>;

export type { createAccountDto, loginDto };
export { createAccountValidator, loginValidator };
export default createAccountValidator;
