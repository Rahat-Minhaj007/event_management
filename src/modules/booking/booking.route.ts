import { Router } from "express";
import { bookingController } from "./booking.controller";
import authMiddleware from "../../middleware/auth.middleware";

const router = Router();
// /api/v1/bookings
router.post(
  "/",
  authMiddleware("organizer", "attendee"),
  bookingController.createBookingController,
);
export const bookingRoutes = router;
