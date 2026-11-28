export class DBError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);

    // TypeScript-এ Error এক্সটেন্ড করলে প্রোটোটাইপ চেইন ঠিক রাখার জন্য এটি জরুরি
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}
