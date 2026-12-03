type bookType = {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  cover: string;
  total_copies: number;
  available_copies: number;
  created_at: Date;
};

type genreType = {
  id: number;
  type: string;
};
type loansType = bookType & {
  user_id: number;
  return_date: Date;
  request_date: Date;
  borrow_date: Date;
};
export type { genreType, bookType, loansType };
