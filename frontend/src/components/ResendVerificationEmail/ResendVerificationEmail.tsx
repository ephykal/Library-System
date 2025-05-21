import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/ReduxStore";
// import { resendVerificationEmail } from "../../redux/actions/AuthtenticationActions';
import { resendVerificationEmail } from "../../redux/actions/AuthtenticationActions";
// import "../../layout/styles/ResendVerificationForm.css";

export const ResendVerificationForm: React.FC = () => {
  const emailRef = useRef<HTMLInputElement>(null);
  const dispatch: AppDispatch = useDispatch();
  const [sent, setSent] = useState(false);
  const auth = useSelector((state: RootState) => state.authentication);

  const handleResend = () => {
    if (emailRef.current) {
      dispatch(resendVerificationEmail({ email: emailRef.current.value }));
      setSent(true);
    }
  };

  return (
    <form className="resend-verification-form">
      <h2>Email Not Verified</h2>
      <p>Please enter your email again to receive a verification link.</p>
      <input
        type="email"
        defaultValue={auth.unverifiedEmail}
        placeholder="Enter your email"
        ref={emailRef}
        required
        className="resend-verification-input"
      />
      <button
        type="button"
        onClick={handleResend}
        className="resend-verification-submit"
      >
        Resend Verification Link
      </button>
      {sent && <p>Verification link sent! Please check your email.</p>}
    </form>
  );
};
