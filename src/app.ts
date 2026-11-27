import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import globalErrorHandler from "./utils/globalErrorHandler";
import sendResponse from "./utils/sendResponse";
const app: Application = express();

// root route
app.get("/", (req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "This is root route",
  });
});

// Global Error Handling Middleware
app.use(globalErrorHandler);
export default app;
