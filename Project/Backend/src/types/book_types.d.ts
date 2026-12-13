type bookType = {
    id: number;
    title: string;
    author: string;
    isbn: string;
    genre: string;
    cover: string;
    total_copies: number;
    available_copies: number;
    reading_days: number;
    created_at: Date;
};
type genreType = {
    id: number;
    type: string;
};
type loansType = {
    id: number;
    user_id: number;
    book_id: number;
    request_date: Date;
    borrow_date: Date;
    due_date: Date;
    return_date: Date;
    status: "pending" | "approved" | "returned" | "overdue";
};
export type { genreType, bookType, loansType };
//# sourceMappingURL=book_types.d.ts.map