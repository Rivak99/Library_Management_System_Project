import type { UserType } from "../types/user_types.js";
declare class UserService {
    static login(username: string, password: string): Promise<401 | string>;
    static getUserById(id: number): Promise<UserType | 404 | 500>;
    static getUserProfile(id: number): Promise<UserType | 404 | 500>;
    static createAccount(username: string, email: string, password: string): Promise<number>;
    static updateProfile(username: string, email: string, password: string, id: number): Promise<number>;
    static getAllUsers(): Promise<UserType[] | 404 | 500>;
    static addUser(username: string, email: string, password: string, role: number, account_status: string): Promise<number>;
    static updateUser(id: number, username: string, email: string, password: string, role: number, account_status: string): Promise<number>;
    static deleteUserById(id: number): Promise<500 | boolean>;
}
export default UserService;
//# sourceMappingURL=user_service.d.ts.map