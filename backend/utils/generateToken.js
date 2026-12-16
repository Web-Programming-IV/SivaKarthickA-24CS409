import jwt from "jsonwebtoken";

/**
 * Generates a signed JWT for the given user ID.
 */
export const generateToken = (userId, expiresIn = "7d") => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured in environment variables.");
  }

  return jwt.sign({ id: userId }, secret, { expiresIn });
};

/**
 * Attaches the JWT as an HttpOnly cookie on the Express response.
 */
export const setTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/",
  });
};

/**
 * Clears the authentication cookie on logout.
 */
export const clearTokenCookie = (res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("token", "", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    expires: new Date(0),
    path: "/",
  });
};
