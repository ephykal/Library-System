import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { AppDispatch, RootState } from "../redux/ReduxStore";
// import { fetchUser, resetUser } from "../redux/slice/AuthtenticationSlice";
import "../layout/styles/ProfilePage.css";
import { fetchUser } from "../redux/actions/AuthtenticationActions";
import { resetUser } from "../redux/slice/AuthtenticationSlice";
export default function ProfilePage() {
  const loggedInUser = useSelector(
    (state: RootState) => state.authentication.loggedInUser
  );
  const profileUser = useSelector(
    (state: RootState) => state.authentication.profileUser
  );

  const dispatch: AppDispatch = useDispatch();
  const { userId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Logged-in user:", loggedInUser);
    console.log("Profile user:", profileUser);
  }, [loggedInUser, profileUser]);

  useEffect(() => {
    if (loggedInUser && userId) {
      if (loggedInUser._id === userId || loggedInUser.role === "user") {
        dispatch(fetchUser({ userId, property: "profileUser" }));
      } else {
        navigate("/");
      }
    }
  }, [dispatch, loggedInUser, userId, navigate]);

  // useEffect(() => {
  //   if (userId) {
  //     if (loggedInUser?._id === userId || loggedInUser?.role === "user") {
  //       dispatch(
  //         fetchUser({
  //           userId,
  //           property: "profileUser",
  //         })
  //       );
  //     } else {
  //       navigate("/");
  //     }
  //   }
  // }, [dispatch, loggedInUser?._id, loggedInUser?.role, navigate, userId]);

  const logout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    localStorage.removeItem("userId");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    dispatch(resetUser("loggedInUser"));
    dispatch(resetUser("profileUser"));
    navigate("/");
  };
  return (
    <div className="page">
      <div className="page-container">
        <h1 className="profile-name">
          {profileUser?.name
            ? `${profileUser.name}'s Profile`
            : "Loading profile..."}
        </h1>{" "}
        <div className="profile-page-cols">
          <div className="profile-page-left-column"></div>
          <p>
            <strong>Name:</strong> {profileUser?.name}
          </p>
          <p>
            <strong>Email:</strong> {profileUser?.email}
          </p>
          <p>
            <strong>Role:</strong> {profileUser?.role}
          </p>
          <div className="profile-page-right-column"></div>
          {loggedInUser?._id === profileUser?._id ? (
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          ) : (
            <></>
          )}
        </div>
      </div>
    </div>
  );
}
