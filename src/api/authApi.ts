import { userApi } from "./api";

export const sendOtp = (mobile: string) =>
  userApi(`/auth/otp/send`, { method: "POST", auth: false, body: { mobile } });

export const verifyOtp = (mobile: string, otp: string, guestKey: string) =>
  userApi(`/auth/otp/verify`, {
    method: "POST",
    auth: false,
    body: { mobile, otp, guestKey },
  });
