import { db } from "../../config/db";
import { DBError } from "../../utils/dbErrorHandler";

const createEventRepo = async (payload: any, organizer_id: number) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      payload;
    const query =
      "INSERT INTO events (title,description,category,date,location,total_seats,price,organizer_id,available_seats) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *";
    const queryParams = [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
      total_seats,
    ];
    const result = await db.query(query, queryParams);
    console.log(result.rows[0]);

    return result.rows[0];
  } catch (error: any) {
    throw new DBError(error.message, 500);
  }
};
// organizer_id
export const eventsRepository = {
  createEventRepo,
};
