export type Borrow = {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  book: string | { _id: string; title: string; authors: string[] };
  borrowDate: Date;
  dueDate: Date;
  returnedAt?: Date;
  isReturned: boolean;
  status: "borrowed" | "returned" | "overdue";
  createdAt: Date;
  updatedAt: Date;
  fine: number;
  isOverdue: boolean;
};
