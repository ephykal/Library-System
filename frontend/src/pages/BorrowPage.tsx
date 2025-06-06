// src/pages/BorrowPage.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../redux/ReduxStore";
import { borrowBook } from "../redux/slice/BorrowSlice";
import "../layout/styles/BorrowPage.css";

interface Book {
  _id: string;
  title: string;
  author: string;
  description: string;
}

const BorrowPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const dispatch = useDispatch<AppDispatch>();
  const { loggedInUser } = useSelector(
    (state: RootState) => state.authentication
  );

  useEffect(() => {
    const fetchBooks = async () => {
      const res = await axios.get(
        "http://localhost:2300/api/v1/book-lib/books"
      );
      setBooks(res.data.books);
    };
    fetchBooks();
  }, []);

  const handleBorrow = (bookId: string) => {
    if (
      !loggedInUser ||
      loggedInUser.role !== "user" ||
      !loggedInUser.isVerified
    ) {
      alert("Only verified users can borrow books.");
      return;
    }
    dispatch(borrowBook(bookId));
  };

  return (
    <div className="borrow-page">
      <h2>Available Books</h2>
      <div className="book-grid">
        {books.map((book) => (
          <div key={book._id} className="book-card">
            <h3>{book.title}</h3>
            <p className="author">by {book.author}</p>
            <p className="description">{book.description}</p>
            <button onClick={() => handleBorrow(book._id)}>Borrow</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BorrowPage;
