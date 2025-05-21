import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { RootState } from "../redux/ReduxStore";
import { LoginRegisterModal, Navbar, Footer } from "../components";
import "../layout/styles/Layout.css";

export default function LayoutPage() {
  const state = useSelector((state: RootState) => state.modal);

  return (
    <div className="layout-page">
      {state.displayLogin && <LoginRegisterModal />}
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}
