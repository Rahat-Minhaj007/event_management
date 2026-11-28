import { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { db } from "../config/db";

type Role = "organizer" | "attendee";
const authMiddleware = (...roles: Role[]) => {
  console.log(roles);

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const clientToken = req.headers.authorization as string;
      if (!clientToken) {
        sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access!",
        });

        const decodedToken = jwt.verify(
          clientToken,
          config.JWT_SECRET,
        ) as JwtPayload;

        const queryText = "SELECT * FROM users WHERE id = $1";
        const queryParams = [decodedToken.id];
        const user = await db.query(queryText, queryParams);
        if (user.rowCount === 0) {
          return sendResponse(res, {
            statusCode: 404,
            success: false,
            message: "User not found!",
          });
        }

        if (roles.length && !roles.includes(user.rows[0].role)) {
          return sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "Unauthorized Access!",
          });
        }
        const decodedUserData = {
          id: decodedToken.id,
          role: decodedToken.role,
        };
        req.user = decodedUserData;
        // console.log(req);

        next();
      }
    } catch (error: any) {
      next(error);
    }
  };
};
export default authMiddleware;
