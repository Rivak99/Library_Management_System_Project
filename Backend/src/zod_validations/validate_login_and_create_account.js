import * as z from "zod";
import { usernameValidator, passwordValidator, emailValidator, } from "./zod_validautils.js";
const createAccountValidator = z.strictObject({
    username: usernameValidator,
    email: emailValidator,
    password: passwordValidator,
});
const loginValidator = z.object({
    username: usernameValidator,
    password: passwordValidator,
});
export { createAccountValidator, loginValidator };
export default createAccountValidator;
//# sourceMappingURL=validate_login_and_create_account.js.map