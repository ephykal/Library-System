import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { RootState } from "../redux/ReduxStore";
import "../layout/styles/MyBorrowedBooksPage.css";

interface BorrowedBook {
  _id: string;
  book: {
    title: string;
    author: string;
  };
  borrowDate: string;
  dueDate: string;
  status: string;
}

const MyBorrowedBooksPage: React.FC = () => {
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBook[]>([]);
  const { loggedInUser } = useSelector(
    (state: RootState) => state.authentication
  );

  useEffect(() => {
    const fetchBorrowedBooks = async () => {
      if (
        !loggedInUser ||
        loggedInUser.role !== "user" ||
        !loggedInUser.isVerified
      ) {
        alert("Only verified users can view borrowed books.");
        return;
      }

      try {
        const res = await axios.get(
          "http://localhost:2300/api/v1/book-lib/borrows/my-borrows",
          {
            headers: {
              Authorization: `Bearer ${loggedInUser.token}`,
            },
          }
        );
        setBorrowedBooks(res.data.borrowedBooks);
      } catch (error) {
        alert("Error fetching borrowed books.");
      }
    };

    fetchBorrowedBooks();
  }, [loggedInUser]);

  return (
    <div className="my-borrowed-books">
      <h2>My Borrowed Books</h2>
      {borrowedBooks.length === 0 ? (
        <p>You haven't borrowed any books yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {borrowedBooks.map((borrow) => (
              <tr key={borrow._id}>
                <td>{borrow.book.title}</td>
                <td>{borrow.book.author}</td>
                <td>{new Date(borrow.borrowDate).toLocaleDateString()}</td>
                <td>{new Date(borrow.dueDate).toLocaleDateString()}</td>
                <td>{borrow.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyBorrowedBooksPage;
