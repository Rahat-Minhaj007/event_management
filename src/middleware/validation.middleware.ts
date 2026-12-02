import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { AppError, IErrorDetail } from "../utils/appErrorHandler";

const validateRequest =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors: IErrorDetail[] = result.error.issues.map((issue) => ({
        field: String(issue?.path[0] ?? "body"),
        message: issue.message,
      }));
      return next(new AppError("Validation Error", 400, errors));
    }

    req.body = result.data;
    next();
  };

export default validateRequest;
