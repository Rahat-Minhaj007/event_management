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

    return result.rows[0];
  } catch (error: any) {
    throw new DBError(error.message, 500);
  }
};

const findSoldTicket = async (eventID: string) => {
  try {
    const queryText = `
        SELECT COALESCE(SUM(tickets_booked),0)::int AS sold FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
    `;
    const queryParams = [eventID];
    const result = await db.query(queryText, queryParams);
    console.log(result.rows[0].sold);

    return result.rows[0].sold;
  } catch (error: any) {
    throw new DBError(error.message, 500);
  }
};

const updateEventRepo = async (payload: any, eventID: string) => {
  //  title: z.string().min(1),
  //     description: z.string(),
  //     category: z.string(),
  //     date: z.iso.datetime({ offset: true }).transform((v) => new Date(v)),
  //     location: z.string(),
  //     total_seats: z.number().int().positive(),
  //     price: z.number().nonnegative(),
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
  } = payload;
  const queryText = `
      UPDATE events
      SET title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      available_seats = COALESCE($7, available_seats),
      price = COALESCE($8, price),
      updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `;
  const queryParams = [
    title ?? null,
    description ?? null,
    category ?? null,
    date ?? null,
    location ?? null,
    total_seats ?? null,
    available_seats ?? null,
    price ?? null,
    eventID,
  ];
  const result = await db.query(queryText, queryParams);
  console.log(result.rows[0]);

  return result.rows[0];
};

const deleteEventRepo = async (eventID: string, req_user_id: number) => {
  const findAnyConfirmedBookingQueryText = `
          SELECT COUNT(status)::int as confirmed_booking FROM bookings 
          WHERE status = $1 AND event_id = $2
    `;
  const findAnyConfirmedBookingParams = ["confirmed", eventID];
  const findAnyConfirmedBooking = await db.query(
    findAnyConfirmedBookingQueryText,
    findAnyConfirmedBookingParams,
  );
  if (findAnyConfirmedBooking.rows[0].confirmed_booking > 0) {
    throw new DBError("event has confirmed bookings", 400);
  }

  const findEventQueryText = `
          SELECT * FROM events WHERE id = $1;
    `;
  const findEventParams = [eventID];
  const findEventResult = await db.query(findEventQueryText, findEventParams);
  if (findEventResult.rowCount === 0) {
    throw new DBError("event not found", 404);
  }
  if (findEventResult.rows[0].organizer_id !== req_user_id) {
    throw new DBError("Forbidden, not the owner", 403);
  }

  const queryText = "DELETE FROM events WHERE id = $1";
  const values = [eventID];
  const result = await db.query(queryText, values);
  return result;
};

export const eventsRepository = {
  createEventRepo,
  getEventsRepo,
  singleEventRepo,
  updateEventRepo,
  findSoldTicket,
  deleteEventRepo,
};
