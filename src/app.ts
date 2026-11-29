import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import globalErrorHandler from "./utils/globalErrorHandler";
import sendResponse from "./utils/sendResponse";
import cors from "cors";
import { authRoutes } from "./modules/auth/auth.route";
import { eventsRoutes } from "./modules/event/event.route";
import { bookingRoutes } from "./modules/booking/booking.route";

const app: Application = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// auth module
app.use("/api/v1/auth", authRoutes);
// events module
app.use("/api/v1/events", eventsRoutes);
// booking module
app.use("/api/v1/bookings", bookingRoutes);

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
