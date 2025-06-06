import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./redux/ReduxStore";
import { HomePage, CatalogPage, ProfilePage, LayoutPage } from "./pages";

import { hydrateUser } from "./redux/slice/AuthtenticationSlice";
import { fetchUser } from "./redux/actions/AuthtenticationActions";
import { ResourcePage } from "./pages/ResourcePage";
import MyBorrowedBooksPage from "./pages/BorrowedBooksPage";

// import { ResendVerificationForm } from "./components/ResendVerificationEmail/ResendVerificationEmail";

function App() {
  const loggedInUser = useSelector(
    (state: RootState) => state.authentication.loggedInUser
  );
  const dispatch: AppDispatch = useDispatch();
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData && !loggedInUser) {
      dispatch(hydrateUser(JSON.parse(userData)));
    }
  }, [dispatch, loggedInUser]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const userData = localStorage.getItem("user");

    if (userId && !loggedInUser) {
      if (userData) {
        dispatch(hydrateUser(JSON.parse(userData)));
      } else {
        dispatch(fetchUser({ userId, property: "loggedInUser" }));
      }
    }
  }, [dispatch, loggedInUser]);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LayoutPage />}>
          <Route path="" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/resource/:id" element={<ResourcePage />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
          <Route path="/my-borrowed-books" element={<MyBorrowedBooksPage />} />;
        </Route>
      </Routes>
      {/* <ResendVerificationForm /> */}
    </BrowserRouter>
  );
}

export default App;
