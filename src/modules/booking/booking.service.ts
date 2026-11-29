import { DBError } from "../../utils/dbErrorHandler";
import { eventsRepository } from "../event/event.repository";

const createBookingService = async (payload: any, req_user_id: number) => {
  // Find the event by event_id. If not found, return 404 Not Found.

  // If the event's organizer_id equals req.user.id, return 403 Forbidden (organizers cannot book their own events).

  // If the event date has already passed, return 400 Bad Request.

  // Check if available_seats >= tickets_booked. If insufficient, return 400 Bad Request (Sold Out / Insufficient seats).

  // Calculate total_price = event.price * tickets_booked.

  // Decrement available_seats on the event and insert the booking record with status confirmed.
  const { event_id, tickets_booked } = payload;

  const getSingleEvent = await eventsRepository.singleEventRepo(
    String(event_id),
  );

  const eventDate = new Date(getSingleEvent.date);
  const total_price = getSingleEvent.price * tickets_booked;
  console.log(getSingleEvent.available_seats,tickets_booked );
  
  if (!getSingleEvent) {
    throw new DBError("Event not found", 404);
  }
  if (event_id === req_user_id) {
    throw new DBError("Organizers cannot book their own events", 403);
  }
  if (eventDate.getTime() < Date.now()) {
    throw new DBError("Cannot book an event that has already passed", 400);
  }
  if (getSingleEvent.available_seats <= tickets_booked) {
    throw new DBError("Insufficient available seats for this event", 400);
  }
};

export const bookingService = {
  createBookingService,
};
