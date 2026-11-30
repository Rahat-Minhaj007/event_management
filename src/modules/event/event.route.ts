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
router.get("/", eventsController.getEventsController);
router.get("/:id", eventsController.singleEventController);
router.patch(
  "/:id",
  authMiddleware("organizer"),
  eventsController.updateEventController,
);
router.delete(
  "/:id",
  authMiddleware("organizer"),
  eventsController.deleteEventController,
);

export const eventsRoutes = router;
