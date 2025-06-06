export const isAdmin = (user: any) => user?.role === "admin";
export const isVerifiedUser = (user: any) =>
  user?.role === "user" && user?.isVerified;
