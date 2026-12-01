import { db } from "../../config/db";
import { DBError } from "../../utils/dbErrorHandler";

const createBookingRepo = async (payload: any) => {
  try {
    const { event_id, attendee_id, tickets_booked, total_price } = payload;
    const updateSeatQuery = `
        UPDATE events
        SET available_seats = available_seats - $1,
        updated_at = NOW()
        WHERE id = $2 AND available_seats >= $1
    `;
    const updateSeatParams = [tickets_booked, event_id];
    const updateSeatResult = await db.query(updateSeatQuery, updateSeatParams);

    if (updateSeatResult.rowCount === 0) {
      throw new DBError("Sold Out / Insufficient seats", 400);
    }
    console.log("total_price:", total_price, typeof total_price);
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
    throw new DBError(error.message, 500);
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
    throw new DBError(error.message, 500);
  }
};

export const bookingRepository = {
  createBookingRepo,
  getBookingRepo,
};
