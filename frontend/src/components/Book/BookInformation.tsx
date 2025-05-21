import React from "react";
import { Book } from "../../models/Book";
import { mapAuthorsToString } from "../../utils/BookUtils";
import "../../layout/styles/BookInformation.css";

interface BookInForProps {
  book: Book;
}

export const BookInformation: React.FC<BookInForProps> = ({ book }) => {
  return (
    <div className="book-info">
      <div className="book-info-container">
        <img className="book-info-cover" src={book.coverImage} />
        <div>
          <h2>{book.title}</h2>
          <h2>{mapAuthorsToString(book)}</h2>
          <p>{book.description}</p>
        </div>
      </div>
    </div>
  );
};
