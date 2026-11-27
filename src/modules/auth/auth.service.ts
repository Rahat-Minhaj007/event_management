import bcrypt from "bcryptjs";
import { authRepository } from "./auth.repository";
import sendResponse from "../../utils/sendResponse";

const ALLOWED_ROLES = ["attendee", "organizer"];
const signUpService = async (payload: any) => {
  const { password, role } = payload;
  if (role !== undefined  && !ALLOWED_ROLES.includes(role)) {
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

export const authService = {
  signUpService,
};
