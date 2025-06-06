export type Book = {
  _id: string;
  isbn: string;
  coverImage: string;
  title: string;
  authors: string[];
  description: string;
  subjects: string[];
  publicationDate: Date;
  publisher: string;
  pages: number;
  genre: string;
  records: [];
  availableCopies: number;
  addedBy: {
    _id: string;
    email: string;
    role: string;
  };
};
