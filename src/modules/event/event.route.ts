import { Router } from "express";
import { eventsController } from "./event.controller";
import authMiddleware from "../../middleware/auth.middleware";
import { createEventSchema, updateEventSchema } from "../../utils/auth.validation";
import validateRequest from "../../middleware/validation.middleware";

const router = Router();

// /api/v1/events
router.post(
  "/",
  authMiddleware("organizer"),
  validateRequest(createEventSchema),
  eventsController.createEventController,
);
router.get("/", eventsController.getEventsController);
router.get("/:id", eventsController.singleEventController);
router.patch(
  "/:id",
  authMiddleware("organizer"),
  validateRequest(updateEventSchema),
  eventsController.updateEventController,
);
router.delete(
  "/:id",
  authMiddleware("organizer"),
  eventsController.deleteEventController,
);

export const eventsRoutes = router;
