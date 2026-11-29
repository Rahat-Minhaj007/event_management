import { db } from "../../config/db";
import { DBError } from "../../utils/dbErrorHandler";

const createEventRepo = async (payload: any, organizer_id: number) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      payload;
    const queryText =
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
    const result = await db.query(queryText, queryParams);
    console.log(result.rows[0]);

    return result.rows[0];
  } catch (error: any) {
    throw new DBError(error.message, 500);
  }
};
const getEventsRepo = async (search: string) => {
  try {
    const term = search.trim();
    const queryText = `
      SELECT * FROM events 
      WHERE (title ILIKE $1 OR description ILIKE $1) 
      ORDER BY created_at DESC
    `;

    const queryParams = [`%${term}%`];
    const result = await db.query(queryText, queryParams);
    console.log(result);

    return result.rows;
  } catch (error: any) {
    throw new DBError(error.message, 500);
  }
};

const singleEventRepo = async (eventID: string) => {
  try {
    const trimID = eventID.trim();
    const queryText = `
        SELECT events.id,
        events.title,
        events.description,
        events.category,
        events.date,
        events.location,
        events.total_seats,
        events.available_seats,
        events.price,
        events.organizer_id,
        json_build_object('id',users.id,'name',users.name,'email',users.email) as organizer,
        events.price,
        events.created_at,
        events.updated_at
        FROM events
        LEFT JOIN users on events.organizer_id = users.id
        WHERE events.id=$1
    `;

    const queryParams = [trimID];
    const result = await db.query(queryText, queryParams);
    console.log(result.rows[0]);
    return result.rows[0];
  } catch (error: any) {
    throw new DBError(error.message, 500);
  }
};

export const eventsRepository = {
  createEventRepo,
  getEventsRepo,
  singleEventRepo,
};
