import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { AppDispatch, RootState } from "../redux/ReduxStore";
import { fetchUser } from "../redux/actions/AuthtenticationActions";
import { resetUser } from "../redux/slice/AuthtenticationSlice";
import { getUserHistory } from "../redux/slice/BorrowSlice";
import { ReturnBookButton } from "../components";
import "../layout/styles/ProfilePage.css";
// import "../layout/styles/BorrowedBooksTable.css";
export default function ProfilePage() {
  const loggedInUser = useSelector(
    (state: RootState) => state.authentication.loggedInUser
  );
  const profileUser = useSelector(
    (state: RootState) => state.authentication.profileUser
  );
  const {
    userBorrows,
    isFetchingHistory,
    error: borrowError,
  } = useSelector((state: RootState) => state.borrow);
  const { loading: userLoading, error: userError } = useSelector(
    (state: RootState) => state.authentication
  );

  const dispatch: AppDispatch = useDispatch();
  const { userId } = useParams();
  const navigate = useNavigate();

  // Log current user states for debugging
  useEffect(() => {
    console.log("Logged-in user:", loggedInUser);
    console.log("Profile user:", profileUser);
    console.log("User borrows:", userBorrows);
  }, [loggedInUser, profileUser, userBorrows]);

  // Fetch profile user details
  useEffect(() => {
    if (userId) {
      // Allow user to view their own profile or if they are an admin
      if (loggedInUser?._id === userId || loggedInUser?.role === "admin") {
        dispatch(fetchUser({ userId, property: "profileUser" }));
      } else {
        // Redirect if trying to view someone else's profile without admin rights
        //navigate("/"); // Re-enable this navigate if you want to enforce access control
      }
    }
  }, [dispatch, loggedInUser, userId, navigate]);

  // Fetch user's borrow history when profileUser is loaded and userId is available
  useEffect(() => {
    if (profileUser && profileUser._id) {
      dispatch(getUserHistory(profileUser._id));
    }
  }, [dispatch, profileUser]);

  const logout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    localStorage.removeItem("userId");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    dispatch(resetUser("loggedInUser"));
    dispatch(resetUser("profileUser"));
    navigate("/");
  };

  if (userLoading || isFetchingHistory) {
    return (
      <p className="loading-message">Loading profile and borrowed books...</p>
    );
  }

  if (userError) {
    return (
      <p className="error-message">Error loading user profile: {userError}</p>
    );
  }

  if (borrowError) {
    return (
      <p className="error-message">
        Error loading borrowed books: {borrowError}
      </p>
    );
  }

  // Filter for currently borrowed books and sort them
  const currentlyBorrowedBooks = userBorrows
    .filter((borrow) => borrow.status === "borrowed")
    .sort((a, b) => {
      // Sort by due date, overdue first
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      const now = Date.now();

      const isAOverdue = dateA < now;
      const isBOverdue = dateB < now;

      if (isAOverdue && !isBOverdue) return -1; // A is overdue, B is not, A comes first
      if (!isAOverdue && isBOverdue) return 1; // B is overdue, A is not, B comes first

      return dateA - dateB; // Otherwise, sort by due date ascending
    });

  return (
    <div className="page">
      <div className="page-container">
        <h1 className="profile-name">
          {profileUser?.name ? `${profileUser.name}'s Profile` : "Profile"}
        </h1>{" "}
        <div className="profile-details-section">
          <p>
            <strong>Name:</strong> {profileUser?.name || "N/A"}
          </p>
          <p>
            <strong>Email:</strong> {profileUser?.email || "N/A"}
          </p>
          <p>
            <strong>Role:</strong> {profileUser?.role || "N/A"}
          </p>
          {loggedInUser?._id === profileUser?._id && (
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          )}
        </div>
        <h2 className="borrowed-books-heading">Currently Borrowed Books</h2>
        {currentlyBorrowedBooks.length > 0 ? (
          <div className="borrowed-books-table-container">
            <table className="borrowed-books-table">
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Author(s)</th>
                  <th>Borrow Date</th>
                  <th>Due Date</th>
                  <th>Overdue</th>
                  <th>Fine</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {currentlyBorrowedBooks.map((borrow) => {
                  const dueDate = new Date(borrow.dueDate);
                  const now = new Date();
                  const isOverdue = dueDate < now;

                  return (
                    <tr
                      key={borrow._id}
                      className={isOverdue ? "overdue-row" : ""}
                    >
                      <td>
                        {typeof borrow.book === "object" && borrow.book !== null
                          ? borrow.book.title
                          : "N/A"}
                      </td>
                      <td>
                        {typeof borrow.book === "object" &&
                        borrow.book !== null &&
                        Array.isArray(borrow.book.authors)
                          ? borrow.book.authors.join(", ")
                          : "N/A"}
                      </td>
                      <td>
                        {new Date(borrow.borrowDate).toLocaleDateString()}
                      </td>
                      <td>{dueDate.toLocaleDateString()}</td>
                      <td
                        className={
                          isOverdue ? "overdue-status" : "not-overdue-status"
                        }
                      >
                        {isOverdue ? "Yes" : "No"}
                      </td>
                      <td className="fine-amount">
                        {borrow.fine > 0
                          ? `₦${borrow.fine.toFixed(2)}`
                          : "₦0.00"}
                      </td>
                      <td>
                        <ReturnBookButton borrowId={borrow._id} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="no-borrowed-books-message">
            No books currently borrowed.
          </p>
        )}
      </div>
    </div>
  );
}
