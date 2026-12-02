import { db } from "../../config/db";
import { AppError } from "../../utils/appErrorHandler";
import { ISignupUser } from "../../utils/auth.validation";


const signUpRepo = async (payload: ISignupUser) => {
  try {
    const { name, email, password, role } = payload;
    const query =
      "INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3, COALESCE($4, 'attendee')) RETURNING id,name,email,role,created_at,updated_at";
    const queryParams = [name, email, password, role];
    const result = await db.query(query, queryParams);
    return result.rows[0];
  } catch (error: any) {
    console.log("sign up",error);
    
    if (error.code === "23505") {
      throw new AppError("Email already exists", 409);
    } else if (error.code === "23502") {
      throw new AppError("Validation failure", 400);
    } else {
      throw new AppError("Database Error", 500);
    }
  }
};

const findUserByEmailRepo = async (email: string) => {
  try {
    const queryText = "SELECT * FROM users WHERE email=$1";
    const queryParams = [email];
    const result = await db.query(queryText, queryParams);
    return result;
  } catch (error: any) {
    throw new AppError("Database Error", 500);
  }
};

export const authRepository = {
  signUpRepo,
  findUserByEmailRepo,
};
