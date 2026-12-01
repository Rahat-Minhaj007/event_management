import { DBError } from "../../utils/dbErrorHandler";
import { eventsRepository } from "../event/event.repository";
import { bookingRepository } from "./booking.repository";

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

  console.log(getSingleEvent);

  if (!getSingleEvent) {
    throw new DBError("Event not found", 404);
  }

  const eventDate = new Date(getSingleEvent.date);
  const total_price = Number(getSingleEvent.price) * tickets_booked;
  console.log(getSingleEvent, req_user_id);

  if (getSingleEvent.organizer_id === req_user_id) {
    throw new DBError("Organizers cannot book their own events", 403);
  }
  if (eventDate.getTime() < Date.now()) {
    throw new DBError("Cannot book an event that has already passed", 400);
  }

  const newPayload = {
    event_id,
    tickets_booked,
    total_price,
    attendee_id: req_user_id,
  };
  console.log(newPayload);

  const result = await bookingRepository.createBookingRepo(newPayload);

  return result;
};

const getBookingService = async (req_user_id: number) => {
  const result = await bookingRepository.getBookingRepo(req_user_id);
  return result;
};

const cancelBookingService = async (req_user_id: number, bookingId: number) => {
  const booking = await bookingRepository.getSingleBookingRepo(
    req_user_id,
    bookingId,
  );

  console.log(booking);

  console.log(
    "booking[0].attendee_id:::",
    booking[0].attendee_id,
    "req_user_id",
    req_user_id,
  );

  if (!booking) {
    throw new DBError("Booking not found", 404);
  }
  if (Number(booking[0].attendee_id) !== Number(req_user_id)) {
    throw new DBError("Forbidden", 403);
  }
  if (booking[0].status === "cancelled") {
    throw new DBError("Conflict, booking already canceled", 409);
  }
  if (booking[0].status === "cancelled") {
    throw new DBError("Conflict, booking already canceled", 409);
  }
  const eventDate = new Date(booking[0].date);
  if (eventDate.getTime() < Date.now() || eventDate.getTime() === Date.now()) {
    if (eventDate.getTime() < Date.now()) {
      throw new DBError("Can't cancel, event date already passed", 400);
    } else if (eventDate.getTime() === Date.now()) {
      throw new DBError("Can't cancel, event date already started", 400);
    }
  }

  const result = await bookingRepository.cancelBookingRepo(
    req_user_id,
    bookingId,
    booking[0].tickets_booked,
    booking[0].event.id,
  );
  return result;
};

export const bookingService = {
  createBookingService,
  getBookingService,
  cancelBookingService,
};
