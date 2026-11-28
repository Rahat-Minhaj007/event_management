import { db } from "../../config/db";

const signUpRepo = async (payload: any) => {
  try {
    const { name, email, password, role } = payload;
    const query =
      "INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3, COALESCE($4, 'attendee')) RETURNING id,name,email,role,created_at,updated_at";
    const queryParams = [name, email, password, role];
    const result = await db.query(query, queryParams);
    return result.rows[0];
  } catch (error: any) {
    console.log(error);

    if (error.code === "23505") {
      const err: any = new Error("Email already exists");
      err.statusCode = 409;
      throw err;
    } else if (error.code === "23502") {
      const err: any = new Error("Validation failure");
      err.statusCode = 400;
      throw err;
    } else {
      const err: any = new Error("Database Error");
      err.statusCode = 500;
      throw err;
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
    console.log(error);
  }
};

export const authRepository = {
  signUpRepo,
  findUserByEmailRepo,
};
