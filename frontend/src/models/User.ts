// const passwordRegex =
//   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// const emailRegex =
//   /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export type User = {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isVerified: boolean;
  authProvider: "local" | "google";
  token: string;
};

export interface LoginUserPayload {
  email: string;
  password: string;
}

export interface RegisterUserPayload {
  role: "user" | "admin";
  name: string;
  email: string;
  password: string;
  // authProvider: "local" | "google";
}

export interface FetchUserPayload {
  userId: string;
  property: "loggedInUser" | "profileUser";
}

export interface ForgotPasswordPayload {
  email: string;
  adminSecret?: string;
}

// export in
