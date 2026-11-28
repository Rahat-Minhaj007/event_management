import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import globalErrorHandler from "./utils/globalErrorHandler";
import sendResponse from "./utils/sendResponse";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import { eventsRoute } from "./modules/event/event.route";

const app: Application = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// auth module
app.use("/api/v1/auth", authRoute);
// events module
app.use("/api/v1/events", eventsRoute);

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
