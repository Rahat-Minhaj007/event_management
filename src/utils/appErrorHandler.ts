export interface IErrorDetail {
  field: string;
  message: string;
}
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: IErrorDetail[];
  constructor(message: string, statusCode: number, errors?: IErrorDetail[]) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    if (errors !== undefined) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}
