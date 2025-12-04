import jwt from "jsonwebtoken";

export const generateJWTToken = (res, userId, role) => {
  const token = jwt.sign(
    { userId, role }, // include role in payload
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("token", token, {
  httpOnly: true,
  secure: false,       // localhost is not HTTPS
  sameSite: "lax",     // allow sending cookie from frontend to backend
  maxAge: 7 * 24 * 60 * 60 * 1000, 
});


  return token;
};
