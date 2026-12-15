import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

export const cookieOptions = {
  ...baseOptions,
  maxAge: ONE_DAY_MS,
};

export function getCookieOptions(keepLoggedIn = false) {
  if (keepLoggedIn) {
    return {
      ...baseOptions,
      maxAge: THIRTY_DAYS_MS,
    };
  }
  // Omit maxAge when unchecked so the browser treats it as a session cookie
  return { ...baseOptions };
}

export const clearCookieOptions = baseOptions;

export function signToken(userId, keepLoggedIn = false) {
  const expiresIn = keepLoggedIn
    ? process.env.JWT_REMEMBER_EXPIRES_IN || "30d"
    : process.env.JWT_EXPIRES_IN || "1d";

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn });
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
