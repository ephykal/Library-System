import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/ReduxStore";
import { returnBook, getUserHistory } from "../../redux/slice/BorrowSlice";

import "../../layout/styles/ReturnButton.css";

interface ReturnBookButtonProps {
  borrowId: string;
}

export const ReturnBookButton: React.FC<ReturnBookButtonProps> = ({
  borrowId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loggedInUser } = useSelector(
    (state: RootState) => state.authentication
  );
  const { isReturning, error } = useSelector(
    (state: RootState) => state.borrow
  );
  const [successMessage, setSuccessMessage] = useState("");

  const handleReturn = async () => {
    if (!loggedInUser) {
      alert("You must be logged in to return a book.");
      return;
    }

    if (!loggedInUser.isVerified) {
      alert("Please verify your email before returning books.");
      return;
    }

    try {
      await dispatch(returnBook(borrowId)).unwrap();
      setSuccessMessage("Book returned successfully!");
      dispatch(getUserHistory(loggedInUser._id));
    } catch (err: any) {
      alert(err || "Failed to return the book.");
    }
  };

  return (
    <div className="return-button-container">
      <button onClick={handleReturn} disabled={isReturning}>
        {isReturning ? "Returning..." : "Return Book"}
      </button>
      {successMessage && <p className="success">{successMessage}</p>}
      {error && <p className="error">Error: {error}</p>}
    </div>
  );
};
