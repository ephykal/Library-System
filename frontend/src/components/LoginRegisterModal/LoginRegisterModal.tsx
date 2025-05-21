import { useDispatch, useSelector } from "react-redux";

import { Modal } from "../index";
import "../../layout/styles/Modal.css";
import type { AppDispatch, RootState } from "../../redux/ReduxStore";
import { useEffect, useState } from "react";
import { setDisplayLogin } from "../../redux/slice/ModalSlice";
import { LoginForm } from "../Login-form/Login-form";
import { RegisterForm } from "../RegisterForm/RegisterForm";
import { ResendVerificationForm } from "../ResendVerificationEmail/ResendVerificationEmail";

export const LoginRegisterModal: React.FC = () => {
  const authState = useSelector((state: RootState) => state.authentication);
  const dispatch: AppDispatch = useDispatch();

  const [login, setLogin] = useState<boolean>(true);

  const closeModal = () => {
    dispatch(setDisplayLogin(false));
  };

  // const toggleLogin = () => {
  //   setLogin(login);
  // };

  const toggleLogin = () => {
    setLogin((prevLogin) => !prevLogin);
  };

  useEffect(() => {
    if (authState.loggedInUser) {
      closeModal();
    }

    return () => {
      if (authState.loggedInUser) {
        localStorage.setItem("userId", authState.loggedInUser._id);
      }
    };
  }, [authState.loggedInUser]);

  // return (
  //   <Modal
  //     content={
  //       login ? (
  //         <LoginForm toggleRegister={toggleLogin} />
  //       ) : (
  //         <RegisterForm toggleLogin={toggleLogin} />
  //       )
  //     }
  //     toggleModal={closeModal}
  //   />
  // );
  const getModalContent = () => {
    if (authState.needsVerification) {
      return <ResendVerificationForm />;
    }
    return login ? (
      <LoginForm toggleRegister={toggleLogin} />
    ) : (
      <RegisterForm toggleLogin={toggleLogin} />
    );
  };

  return <Modal content={getModalContent()} toggleModal={closeModal} />;
};
