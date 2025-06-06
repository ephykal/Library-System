import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/ReduxStore";
import { borrowBook, getUserHistory } from "../../redux/slice/BorrowSlice";
import "../../layout/styles/BorrowButton.css";

interface BorrowBookButtonProps {
  bookId: string;
}

export const BorrowBookButton: React.FC<BorrowBookButtonProps> = ({
  bookId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loggedInUser } = useSelector(
    (state: RootState) => state.authentication
  );
  const {
    isBorrowing,
    error,
    userBorrows = [],
  } = useSelector((state: RootState) => state.borrow);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (loggedInUser) dispatch(getUserHistory(loggedInUser._id));
  }, [loggedInUser, dispatch]);

  const alreadyBorrowed = userBorrows?.find((b) => {
    if (!b || !b.book) return false;

    const bookIdMatch =
      typeof b.book === "string"
        ? b.book === bookId
        : typeof b.book === "object" &&
          "_id" in b.book &&
          (b.book as { _id: string })._id === bookId;

    return bookIdMatch && b.status !== "returned";
  });

  const handleBorrow = async () => {
    if (!loggedInUser) {
      alert("You must be logged in to borrow a book.");
      return;
    }

    if (loggedInUser.role === "admin") {
      alert("Admins are not allowed to borrow books.");
      return;
    }

    if (!loggedInUser.isVerified) {
      alert("Please verify your email before borrowing books.");
      return;
    }

    try {
      await dispatch(
        borrowBook({
          user: loggedInUser._id,
          book: bookId,
          dueDate: new Date(
            Date.now() + 14 * 24 * 60 * 60 * 1000
          ).toISOString(),
        })
      ).unwrap();
      setSuccessMessage("Book borrowed successfully!");
      dispatch(getUserHistory(loggedInUser._id));
    } catch (err: any) {
      alert(err || "Failed to borrow the book.");
    }
  };

  return (
    <div className="borrow-button-container">
      <button
        onClick={handleBorrow}
        disabled={isBorrowing || !!alreadyBorrowed}
      >
        {isBorrowing
          ? "Borrowing..."
          : alreadyBorrowed
          ? "Already Borrowed"
          : "Borrow Book"}
      </button>

      {successMessage && <p className="success">{successMessage}</p>}
      {error && <p className="error">Error: {error}</p>}
    </div>
  );
};
