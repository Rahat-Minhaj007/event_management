import { db } from "../../config/db";
import { AppError } from "../../utils/appErrorHandler";
import { ICreateBookingRecord } from "../../utils/auth.validation";

const createBookingRepo = async (payload: ICreateBookingRecord) => {
  try {
    const { event_id, attendee_id, tickets_booked, total_price } = payload;
    const updateSeatQuery = `
        UPDATE events
        SET available_seats = COALESCE(available_seats - $1, available_seats),
        updated_at = NOW()
        WHERE id = $2 AND available_seats >= $1
    `;
    const updateSeatParams = [tickets_booked, event_id];
    const updateSeatResult = await db.query(updateSeatQuery, updateSeatParams);

    if (updateSeatResult.rowCount === 0) {
      throw new AppError("Sold Out / Insufficient seats", 400);
    }

    const queryText = `
      INSERT INTO bookings 
      (event_id, attendee_id, tickets_booked, total_price, status ) 
      VALUES ($1, $2, $3, $4, $5)
      RETURNING * 
  `;
    const queryParams = [
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      "confirmed",
    ];
    const result = await db.query(queryText, queryParams);

    return result.rows[0];
  } catch (error: any) {
    throw new AppError(error.message, 500);
  }
};

const getBookingRepo = async (req_user_id: number) => {
  try {
    const queryText = `
    SELECT bookings.id,
    json_build_object('id',events.id,'title',events.title,'date',events.date,'location',events.location) as event,
    bookings.tickets_booked,
    bookings.total_price,
    bookings.status,
    bookings.created_at
    FROM bookings
    LEFT JOIN events on bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at ASC
    `;
    const queryParams = [req_user_id];
    const result = await db.query(queryText, queryParams);
    return result.rows;
  } catch (error: any) {
    throw new AppError(error.message, 500);
  }
};

const getSingleBookingRepo = async (
  req_user_id: number,
  booking_id: number,
) => {
  try {
    const queryText = `
    SELECT bookings.id,
    json_build_object('id',events.id,'title',events.title,'date',events.date,'location',events.location) as event,
    bookings.attendee_id,
    bookings.tickets_booked,
    bookings.total_price,
    bookings.status,
    bookings.created_at
    FROM bookings
    LEFT JOIN events on bookings.event_id = events.id
    WHERE bookings.attendee_id = $1 AND bookings.id = $2
    ORDER BY bookings.created_at ASC
    `;
    const queryParams = [req_user_id, booking_id];
    const result = await db.query(queryText, queryParams);
    return result.rows;
  } catch (error: any) {
    throw new AppError(error.message, 500);
  }
};

const cancelBookingRepo = async (
  req_user_id: number,
  booked_id: number,
  booked_ticket: number,
  event_id: number,
) => {
  const updateSeatQuery = `
        UPDATE events
        SET available_seats = available_seats + $1,
        updated_at = NOW()
        WHERE id = $2
    `;
  const updateSeatParams = [booked_ticket, event_id];
  const updateSeatResult = await db.query(updateSeatQuery, updateSeatParams);
  if (updateSeatResult.rowCount === 0) {
    throw new AppError("can't update the event seat", 500);
  }
  const queryText = `
        UPDATE bookings SET status = $1,
        updated_at = NOW()
        WHERE id = $2
        RETURNING *;
  `;
  const queryParams = ["cancelled", booked_id];
  const result = await db.query(queryText, queryParams);
  return result.rows[0];
};

export const bookingRepository = {
  createBookingRepo,
  getBookingRepo,
  cancelBookingRepo,
  getSingleBookingRepo,
};
