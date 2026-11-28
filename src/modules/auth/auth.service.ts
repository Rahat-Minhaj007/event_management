import bcrypt from "bcryptjs";
import { authRepository } from "./auth.repository";
import sendResponse from "../../utils/sendResponse";
import jwt from "jsonwebtoken";
import config from "../../config/env";

const ALLOWED_ROLES = ["attendee", "organizer"];

const signUpService = async (payload: any) => {
  const { password, role } = payload;
  if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
    const err: any = new Error("Invalid role");
    err.statusCode = 400;
    throw err;
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await authRepository.signUpRepo({
    ...payload,
    password: hashedPassword,
  });
  return result;
};

const loginService = async (payload: any) => {
  // check if the user exist
  // check if the password match
  // if pass all than generate jwt token
  const { email, password } = payload;
  const user = await authRepository.findUserByEmailRepo(email);
  if (!user || user.rowCount === 0) {
    throw new Error("Invalid Credential!");
  }
  const matchedPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchedPassword) {
    throw new Error("Invalid Credential!");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };
  const accessToken = jwt.sign(jwtPayload, config.jwtSecreteKey);
  const response = {
    token: accessToken,
    user: jwtPayload,
  };
  return response;
};

export const authService = {
  signUpService,
  loginService,
};
