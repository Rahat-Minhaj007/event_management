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

export const bookingRepository = {
  createBookingRepo,
};
