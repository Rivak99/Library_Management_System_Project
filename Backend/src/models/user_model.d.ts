import type { UserType } from "../types/user_types.js";
declare class UserModel {
    static getUserByUsername(username: string): Promise<UserType | undefined>;
    static getUserById(id: number): Promise<UserType | undefined>;
    static createAccount(username: string, email: string, password: string): Promise<boolean | number>;
    static updateProfile(username: string, email: string, hashedPassword: string, id: number): Promise<boolean>;
    static getAllusers(): Promise<UserType[] | undefined>;
    static AddUser(username: string, email: string, password: string, role: number, account_status: string): Promise<boolean>;
    static updateUser(id: number, username: string, email: string, password: string, role: number, account_status: string): Promise<boolean>;
    static deleteUserById(id: number): Promise<boolean>;
}
export default UserModel;
//# sourceMappingURL=user_model.d.ts.map