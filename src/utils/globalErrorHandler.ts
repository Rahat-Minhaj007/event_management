import type { NextFunction, Request, Response } from "express";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = err.statusCode ?? 500;
  let message = err.isOperational ? err.message : "Internal Server Error";
  let errDetails = err.errors && { errors: err.errors };
  console.log(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...errDetails,
  });
};

export default globalErrorHandler;
