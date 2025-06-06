import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchBookById } from "../redux/slice/BookSice";
import { RootState, AppDispatch } from "../redux/ReduxStore";
import "../layout/styles/ResourcePage.css";
import { BorrowBookButton, ReturnBookButton } from "../components";
import { getUserHistory } from "../redux/slice/BorrowSlice";

export const ResourcePage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams();

  const { selectedBook, loading, error } = useSelector(
    (state: RootState) => state.book
  );
  const { userBorrows } = useSelector((state: RootState) => state.borrow);
  const { loggedInUser } = useSelector(
    (state: RootState) => state.authentication
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchBookById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (loggedInUser) {
      dispatch(getUserHistory(loggedInUser._id));
    }
  }, [loggedInUser, dispatch]);

  if (loading) return <p>Loading...</p>;
  if (error || !selectedBook) return <p>Book not found.</p>;

  const borrowedRecord = Array.isArray(userBorrows)
    ? userBorrows.find((borrow) => {
        if (!borrow || !borrow.book || !selectedBook) {
          return false;
        }

        let borrowBookId;
        if (typeof borrow.book === "string") {
          borrowBookId = borrow.book;
        } else if (
          typeof borrow.book === "object" &&
          borrow.book !== null &&
          borrow.book._id
        ) {
          borrowBookId = borrow.book._id;
        } else {
          return false;
        }
        console.log("Current selectedBook:", selectedBook);
        console.log("curren userBorrows:", userBorrows);

        console.log("Comparing:", {
          borrowId: borrow._id,
          borrowBookId: borrowBookId,
          selectedBookId: selectedBook._id,
          borrowStatus: borrow.status,
        });

        return (
          borrowBookId === selectedBook._id && borrow.status === "borrowed"
        );
      })
    : undefined;

  return (
    <div className="book-detail-page">
      <img
        src={selectedBook.coverImage}
        alt={selectedBook.title}
        className="book-cover"
      />
      <h1>{selectedBook.title}</h1>
      <h3>
        By{" "}
        {Array.isArray(selectedBook.authors)
          ? selectedBook.authors.join(", ")
          : selectedBook.authors}
      </h3>
      <p>
        <strong>Genre:</strong> {selectedBook.genre}
      </p>
      <p>
        <strong>Description:</strong> {selectedBook.description}
      </p>
      <p>
        <strong>Pages:</strong> {selectedBook.pages}
      </p>
      <p>
        <strong>Published:</strong>{" "}
        {selectedBook.publicationDate instanceof Date
          ? selectedBook.publicationDate.toLocaleDateString()
          : selectedBook.publicationDate}
      </p>
      <p>
        <strong>Available Copies:</strong> {selectedBook.availableCopies}
      </p>

      {loggedInUser?.isVerified ? (
        borrowedRecord ? (
          <ReturnBookButton borrowId={borrowedRecord._id} />
        ) : (
          <BorrowBookButton bookId={selectedBook._id} />
        )
      ) : (
        <p>Please verify your email to borrow or return books.</p>
      )}
    </div>
  );
};
