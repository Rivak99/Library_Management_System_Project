import { type Request, type Response } from "express";
declare class UserController {
    static createAccount: (req: Request, res: Response) => Promise<void>;
    static login: (req: Request, res: Response) => Promise<void>;
    static logout: (req: Request, res: Response) => Promise<void>;
    static updateProfile: (req: Request, res: Response) => Promise<void>;
    static getUserProfile: (req: Request, res: Response) => Promise<void>;
    static getUserById: (req: Request, res: Response) => Promise<void>;
    static getAllUsers(req: Request, res: Response): Promise<void>;
    static AddUser: (req: Request, res: Response) => Promise<void>;
    static updateUser: (req: Request, res: Response) => Promise<void>;
    static deleteUserById(req: Request, res: Response): Promise<void>;
}
export default UserController;
//# sourceMappingURL=user_controller.d.ts.map