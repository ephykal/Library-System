import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/ReduxStore";
import {
  loginUser,
  resendVerificationEmail,
} from "../../redux/actions/AuthtenticationActions";
import "../../layout/styles/LoginForm.css";

interface LoginFormProps {
  toggleRegister(): void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ toggleRegister }) => {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const auth = useSelector((state: RootState) => state.authentication);
  const dispatch: AppDispatch = useDispatch();

  const [verificationSent, setVerificationSent] = useState(false);
  const [resendError, setResendError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);

  const handleLoginUser = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setVerificationSent(false);
    if (emailRef.current && passwordRef.current) {
      dispatch(
        loginUser({
          email: emailRef.current.value,
          password: passwordRef.current.value,
        })
      );
    }
  };

  const handleResendVerification = async () => {
    if (!emailRef.current) return;
    const email = emailRef.current.value;
    setResendLoading(true);
    setResendError("");
    setVerificationSent(false);

    try {
      await dispatch(resendVerificationEmail({ email })).unwrap();
      setVerificationSent(true);
    } catch (err: any) {
      setResendError(
        typeof err === "string" ? err : "Failed to resend verification email"
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <form method="post" className="login-form">
      <h2>Please Login</h2>

      {auth.error === true && auth.errorMessage === "Email not verified" && (
        <>
          <p className="login-form-error">
            ⚠️ Your account is not yet verified.
          </p>

          {verificationSent ? (
            <p className="login-form-success">
              ✅ A verification email has been resent. Please check your inbox
              or spam folder.
            </p>
          ) : (
            <p className="login-form-resend">
              Didn’t receive the email?{" "}
              <span
                className="resend-link"
                onClick={handleResendVerification}
                style={{
                  color: resendLoading ? "gray" : "blue",
                  cursor: resendLoading ? "not-allowed" : "pointer",
                  textDecoration: "underline",
                }}
              >
                {resendLoading ? "Sending..." : "Resend Verification Email"}
              </span>
            </p>
          )}

          {resendError && <p className="login-form-error">❌ {resendError}</p>}
        </>
      )}

      {auth.error && auth.errorMessage !== "Email not verified" && (
        <p className="login-form-error">{auth.message || auth.error}</p>
      )}

      <div className="login-form-input-group">
        <h6>Email</h6>
        <input
          type="text"
          className="login-form-input"
          name="email"
          placeholder="email"
          required
          ref={emailRef}
        />
      </div>
      <div className="login-form-input-group">
        <h6>Password</h6>
        <input
          type="password"
          className="login-form-input"
          name="password"
          placeholder="password"
          required
          ref={passwordRef}
        />
      </div>

      <button
        className="login-form-submit"
        onClick={handleLoginUser}
        disabled={auth.loading}
      >
        {auth.loading ? "Logging in..." : "Login"}
      </button>

      <p>
        Don't have an account?{" "}
        <span
          className="login-form-register"
          onClick={toggleRegister}
          style={{
            color: "blue",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          Create one here.
        </span>
      </p>
    </form>
  );
};
