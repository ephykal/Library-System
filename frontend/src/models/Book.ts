export type Book = {
  _id: string;
  isbn: string;
  coverImage: string;
  title: string;
  authors: string[];
  description: string;
  subjects: string[];
  publishedDate: Date;
  publisher: string;
  pages: number;
  genre: string;
  records: [];
};
