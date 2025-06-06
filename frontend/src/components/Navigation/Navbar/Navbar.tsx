import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/ReduxStore";
import { setDisplayLogin } from "../../../redux/slice/ModalSlice";
// import { queryBooks } from "../../../redux/slice/BookSice";
import "../../../layout/styles/Navbar.css";
import Book from "@mui/icons-material/Book";
import SearchIcon from "@mui/icons-material/Search";

export const Navbar: React.FC = () => {
  const searchRef = useRef<HTMLInputElement>(null);
  const authState = useSelector((state: RootState) => state.authentication);
  const dispatch: AppDispatch = useDispatch();

  // Inside component
  const navigate = useNavigate();

  const handleSearch = () => {
    const value = searchRef.current?.value.trim();
    // const queryParams = value
    //   ? new URLSearchParams({ query: value }).toString()
    //   : "";
    // navigate(`/catalog?${queryParams}`);
    if (value) {
      const queryParams = new URLSearchParams({
        title: value,
        author: value,
        // genre: value,
      }).toString();
      navigate(`/catalog?${queryParams}`);

      // navigate(`/catalog?${queryParams}`);
      if (searchRef.current) {
        searchRef.current.value = "";
      }
    }
  };

  const handleEnterKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  const navigateToProfile = () => {
    if (authState.loggedInUser) {
      window.location.href = `/profile/${authState.loggedInUser._id}`;
    }
  };

  const toggleLogin = () => {
    dispatch(setDisplayLogin(true));
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo-section">
        <Book sx={{ fontSize: "3rem" }} />
        <h1>My Library</h1>
      </Link>
      <div className="navbar-option-section">
        <Link to="/catalog" className="navbar-option navbar-link">
          <h2>View Catalog</h2>
        </Link>
        <div className="navbar-search-box">
          <input
            type="text"
            className="navbar-search-input"
            placeholder="search catalog"
            onKeyDown={handleEnterKey}
            ref={searchRef}
          />
          <SearchIcon
            onClick={handleSearch}
            sx={{ cursor: "pointer", fontSize: "2rem" }}
          />
        </div>
        {authState.loggedInUser ? (
          <div className="navbar-option" onClick={navigateToProfile}>
            <h2>{authState.loggedInUser.name}'s Account</h2>
          </div>
        ) : (
          <div className="navbar-option" onClick={toggleLogin}>
            <h2>Login</h2>
          </div>
        )}
      </div>
    </nav>
  );
};
