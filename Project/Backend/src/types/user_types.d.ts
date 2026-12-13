type UserType = UserJwtPayloadType & {
    username: string;
    email: string;
    password: string;
    role: number;
    account_status: string;
};
type UserJwtPayloadType = {
    id: number;
};
export type { UserType, UserJwtPayloadType };
//# sourceMappingURL=user_types.d.ts.map