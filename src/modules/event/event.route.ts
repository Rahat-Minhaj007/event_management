import { Router } from "express";
import { eventsController } from "./event.controller";
import authMiddleware from "../../middleware/auth.middleware";

const router = Router();

// /api/v1/events
router.post(
  "/",
  authMiddleware("organizer"),
  eventsController.createEventController,
);
export const eventsRoute = router;
