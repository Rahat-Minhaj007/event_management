import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import sendResponse from "../utils/sendResponse";

const validateRequest =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: result.error.issues[0]?.message ?? "Validation failed",
      });
    }

    req.body = result.data;
    next();
  };

export default validateRequest;
