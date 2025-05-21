import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./redux/ReduxStore";
// import { HomePage } from "./pages/HomePage";
// import ProfilePage from "./pages/ProfilePage";
import { HomePage, CatalogPage, ProfilePage, LayoutPage } from "./pages";

// import type { User } from "./models/User";
// import LayoutPage from "./pages/LayoutPage";
import { hydrateUser } from "./redux/slice/AuthtenticationSlice";
import { fetchUser } from "./redux/actions/AuthtenticationActions";
import { ResendVerificationForm } from "./components/ResendVerificationEmail/ResendVerificationEmail";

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
  // useEffect(() => {
  //   const storedUser = localStorage.getItem("user");
  //   if (storedUser) {
  //     const parsed = JSON.parse(storedUser);
  //     if (parsed?._id) {
  //       dispatch(hydrateUser(parsed));
  //     }
  //   }
  // }, [dispatch]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const userData = localStorage.getItem("user");
    // if (userId && !loggedInUser) {
    //   dispatch(fetchUser({ userId, property: "loggedInUser" }));
    // }
    if (userId && !loggedInUser) {
      if (userData) {
        // dispatch({
        //   type: "authentication/hydrateUser",
        //   payload: JSON.parse(userData),
        // });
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
          <Route path="/resource/:isbn" element={<>Resource</>} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
        </Route>
      </Routes>
      {/* <ResendVerificationForm /> */}
    </BrowserRouter>
  );
}

export default App;
