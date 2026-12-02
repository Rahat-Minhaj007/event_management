
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";

// src/utils/globalErrorHandler.ts
var globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode ?? 500;
  let message = err.isOperational ? err.message : "Internal Server Error";
  let errDetails = err.errors && { errors: err.errors };
  console.log(err);
  res.status(statusCode).json({
    success: false,
    message,
    ...errDetails
  });
};
var globalErrorHandler_default = globalErrorHandler;

// src/utils/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message,
    data: data.data,
    error: data.error
  });
};
var sendResponse_default = sendResponse;

// src/app.ts
import cors from "cors";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/modules/auth/auth.service.ts
import bcrypt from "bcryptjs";

// src/config/db.ts
import { Pool } from "pg";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d"
};
if (!config.port) {
  throw new Error("Port is missing!");
}
if (!config.connection_string) {
  throw new Error("DATABASE_URL is missing in .env");
}
var env_default = config;

// src/config/db.ts
var db = new Pool({
  connectionString: env_default.connection_string
});
var initDB = async () => {
  try {
    await db.query(`
            CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK (role IN('attendee', 'organizer')),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            );
            `);
    await db.query(`
            CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(100) NOT NULL,
            date TIMESTAMP NOT NULL,
            location VARCHAR(255) NOT NULL,
            total_seats INTEGER NOT NULL CHECK(total_seats > 0),
            available_seats INTEGER NOT NULL CHECK(available_seats >= 0 AND available_seats <= total_seats),
            price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
            organizer_id INTEGER NOT NULL REFERENCES users(id),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      `);
    await db.query(`
            CREATE TABLE IF NOT EXISTS bookings (
            id SERIAL PRIMARY KEY,
            event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
            attendee_id INTEGER NOT NULL REFERENCES users(id),
            tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
            total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
            status VARCHAR(25) NOT NULL DEFAULT 'confirmed' CHECK(status IN('confirmed', 'cancelled')),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
        `);
    console.log("Database connected!");
  } catch (error) {
    throw new Error("Database Error", error);
  }
};

// src/utils/appErrorHandler.ts
var AppError = class extends Error {
  statusCode;
  isOperational;
  errors;
  constructor(message, statusCode, errors) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    if (errors !== void 0) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
};

// src/modules/auth/auth.repository.ts
var signUpRepo = async (payload) => {
  try {
    const { name, email, password, role } = payload;
    const query = "INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3, COALESCE($4, 'attendee')) RETURNING id,name,email,role,created_at,updated_at";
    const queryParams = [name, email, password, role];
    const result = await db.query(query, queryParams);
    return result.rows[0];
  } catch (error) {
    console.log("sign up", error);
    if (error.code === "23505") {
      throw new AppError("Email already exists", 409);
    } else if (error.code === "23502") {
      throw new AppError("Validation failure", 400);
    } else {
      throw new AppError("Database Error", 500);
    }
  }
};
var findUserByEmailRepo = async (email) => {
  try {
    const queryText = "SELECT * FROM users WHERE email=$1";
    const queryParams = [email];
    const result = await db.query(queryText, queryParams);
    return result;
  } catch (error) {
    throw new AppError("Database Error", 500);
  }
};
var authRepository = {
  signUpRepo,
  findUserByEmailRepo
};

// src/modules/auth/auth.service.ts
import jwt from "jsonwebtoken";
var signUpService = async (payload) => {
  const { password, role } = payload;
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await authRepository.signUpRepo({
    ...payload,
    password: hashedPassword
  });
  return result;
};
var loginService = async (payload) => {
  const { email, password } = payload;
  const user = await authRepository.findUserByEmailRepo(email);
  if (!user || user.rowCount === 0) {
    throw new AppError("invalid email or password", 401);
  }
  const matchedPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchedPassword) {
    throw new AppError("invalid email or password", 401);
  }
  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role
  };
  const accessToken = jwt.sign(jwtPayload, env_default.JWT_SECRET, {
    expiresIn: env_default.JWT_EXPIRES_IN
  });
  const response = {
    token: accessToken,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role
    }
  };
  return response;
};
var authService = {
  signUpService,
  loginService
};

// src/modules/auth/auth.controller.ts
var signUpController = async (req, res) => {
  try {
    const result = await authService.signUpService(req.body);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var loginController = async (req, res) => {
  try {
    const result = await authService.loginService(req.body);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var authController = {
  signUpController,
  loginController
};

// src/middleware/validation.middleware.ts
var validateRequest = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: String(issue?.path[0] ?? "body"),
      message: issue.message
    }));
    return next(new AppError("Validation Error", 400, errors));
  }
  req.body = result.data;
  next();
};
var validation_middleware_default = validateRequest;

// src/utils/auth.validation.ts
import { z } from "zod";
var signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["attendee", "organizer"]).default("attendee")
});
var loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required")
});
var createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  date: z.iso.datetime({ message: "Invalid date format" }),
  location: z.string().min(1, "Location is required"),
  total_seats: z.number("Total seats must be a number").int("Total seats must be an integer").positive("Total seats must be greater than 0"),
  price: z.number("Price must be a number").min(0, "Price cannot be negative")
});
var updateEventSchema = createEventSchema.partial().strict().refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required"
});
var createBookingSchema = z.object({
  event_id: z.number().int().positive(),
  tickets_booked: z.number().int().positive()
}).strict();

// src/modules/auth/auth.route.ts
var router = Router();
router.post(
  "/signup",
  validation_middleware_default(signupSchema),
  authController.signUpController
);
router.post(
  "/login",
  validation_middleware_default(loginSchema),
  authController.loginController
);
var authRoutes = router;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.repository.ts
var createEventRepo = async (payload, organizer_id) => {
  try {
    const { title, description, category, date, location, total_seats, price } = payload;
    const queryText = "INSERT INTO events (title,description,category,date,location,total_seats,price,organizer_id,available_seats) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *";
    const queryParams = [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
      total_seats
    ];
    const result = await db.query(queryText, queryParams);
    return result.rows[0];
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var getEventsRepo = async (search) => {
  try {
    const term = search.trim();
    const queryText = `
      SELECT * FROM events 
      WHERE (title ILIKE $1 OR description ILIKE $1) 
      ORDER BY created_at DESC
    `;
    const queryParams = [`%${term}%`];
    const result = await db.query(queryText, queryParams);
    return result.rows;
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var singleEventRepo = async (eventID) => {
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
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var findSoldTicket = async (eventID) => {
  try {
    const queryText = `
        SELECT COALESCE(SUM(tickets_booked),0)::int AS sold FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
    `;
    const queryParams = [eventID];
    const result = await db.query(queryText, queryParams);
    console.log(result.rows[0].sold);
    return result.rows[0].sold;
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var updateEventRepo = async (payload, new_available_seats, eventID) => {
  const { title, description, category, date, location, total_seats, price } = payload;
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
    new_available_seats ?? null,
    price ?? null,
    eventID
  ];
  const result = await db.query(queryText, queryParams);
  console.log(result.rows[0]);
  return result.rows[0];
};
var deleteEventRepo = async (eventID, req_user_id) => {
  const findAnyConfirmedBookingQueryText = `
          SELECT COUNT(status)::int as confirmed_booking FROM bookings 
          WHERE status = $1 AND event_id = $2
    `;
  const findAnyConfirmedBookingParams = ["confirmed", eventID];
  const findAnyConfirmedBooking = await db.query(
    findAnyConfirmedBookingQueryText,
    findAnyConfirmedBookingParams
  );
  if (findAnyConfirmedBooking.rows[0].confirmed_booking > 0) {
    throw new AppError("event has confirmed bookings", 400);
  }
  const findEventQueryText = `
          SELECT * FROM events WHERE id = $1;
    `;
  const findEventParams = [eventID];
  const findEventResult = await db.query(findEventQueryText, findEventParams);
  if (findEventResult.rowCount === 0) {
    throw new AppError("event not found", 404);
  }
  if (findEventResult.rows[0].organizer_id !== req_user_id) {
    throw new AppError("Forbidden, not the owner", 403);
  }
  const queryText = "DELETE FROM events WHERE id = $1";
  const values = [eventID];
  await db.query(queryText, values);
  return null;
};
var eventsRepository = {
  createEventRepo,
  getEventsRepo,
  singleEventRepo,
  updateEventRepo,
  findSoldTicket,
  deleteEventRepo
};

// src/modules/event/event.service.ts
var createEventService = async (payload, organizer_id) => {
  const result = await eventsRepository.createEventRepo(payload, organizer_id);
  return result;
};
var getEventsService = async (payload) => {
  const result = await eventsRepository.getEventsRepo(payload);
  return result;
};
var singleEventService = async (eventID) => {
  const result = await eventsRepository.singleEventRepo(eventID);
  return result;
};
var updateEventService = async (payload, eventID) => {
  const { total_seats } = payload;
  let new_available_seats;
  if (total_seats !== void 0) {
    const sold_seat = await eventsRepository.findSoldTicket(eventID);
    if (total_seats < sold_seat) {
      throw new AppError(
        "Total seats cannot be less than already sold tickets",
        400
      );
    }
    new_available_seats = total_seats - sold_seat;
  }
  const result = await eventsRepository.updateEventRepo(
    payload,
    new_available_seats,
    eventID
  );
  return result;
};
var deleteEventService = async (eventID, req_user_id) => {
  const result = await eventsRepository.deleteEventRepo(eventID, req_user_id);
  return result;
};
var eventsService = {
  createEventService,
  getEventsService,
  singleEventService,
  updateEventService,
  deleteEventService
};

// src/modules/event/event.controller.ts
var createEventController = async (req, res) => {
  try {
    const result = await eventsService.createEventService(
      req.body,
      req.user?.id
    );
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var getEventsController = async (req, res) => {
  const searchQuery = req.query.search;
  try {
    const result = await eventsService.getEventsService(searchQuery ?? "");
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var singleEventController = async (req, res) => {
  const eventID = req.params.id;
  try {
    const result = await eventsService.singleEventService(eventID);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var updateEventController = async (req, res) => {
  try {
    const eventID = req.params.id;
    const result = await eventsService.updateEventService(req.body, eventID);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var deleteEventController = async (req, res) => {
  try {
    const eventID = req.params.id;
    const result = await eventsService.deleteEventService(
      eventID,
      req?.user?.id
    );
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var eventsController = {
  createEventController,
  getEventsController,
  singleEventController,
  updateEventController,
  deleteEventController
};

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var authMiddleware = (...roles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return sendResponse_default(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access!"
        });
      }
      const clientToken = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
      if (!clientToken) {
        return sendResponse_default(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access!"
        });
      }
      const decodedToken = jwt2.verify(
        clientToken,
        env_default.JWT_SECRET
      );
      const queryText = "SELECT * FROM users WHERE id = $1";
      const queryParams = [decodedToken.id];
      const user = await db.query(queryText, queryParams);
      if (user.rowCount === 0) {
        return sendResponse_default(res, {
          statusCode: 404,
          success: false,
          message: "User not found!"
        });
      }
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return sendResponse_default(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access!"
        });
      }
      const decodedUserData = {
        id: decodedToken.id,
        role: decodedToken.role
      };
      req.user = decodedUserData;
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_middleware_default = authMiddleware;

// src/modules/event/event.route.ts
var router2 = Router2();
router2.post(
  "/",
  auth_middleware_default("organizer"),
  validation_middleware_default(createEventSchema),
  eventsController.createEventController
);
router2.get("/", eventsController.getEventsController);
router2.get("/:id", eventsController.singleEventController);
router2.patch(
  "/:id",
  auth_middleware_default("organizer"),
  validation_middleware_default(updateEventSchema),
  eventsController.updateEventController
);
router2.delete(
  "/:id",
  auth_middleware_default("organizer"),
  eventsController.deleteEventController
);
var eventsRoutes = router2;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.repository.ts
var createBookingRepo = async (payload) => {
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
      "confirmed"
    ];
    const result = await db.query(queryText, queryParams);
    return result.rows[0];
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var getBookingRepo = async (req_user_id) => {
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
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var getSingleBookingRepo = async (req_user_id, booking_id) => {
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
  } catch (error) {
    throw new AppError(error.message, 500);
  }
};
var cancelBookingRepo = async (req_user_id, booked_id, booked_ticket, event_id) => {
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
var bookingRepository = {
  createBookingRepo,
  getBookingRepo,
  cancelBookingRepo,
  getSingleBookingRepo
};

// src/modules/booking/booking.service.ts
var createBookingService = async (payload, req_user_id) => {
  const { event_id, tickets_booked } = payload;
  const getSingleEvent = await eventsRepository.singleEventRepo(
    String(event_id)
  );
  if (!getSingleEvent) {
    throw new AppError("Event not found", 404);
  }
  const eventDate = new Date(getSingleEvent.date);
  const total_price = Number(getSingleEvent.price) * tickets_booked;
  if (getSingleEvent.organizer_id === req_user_id) {
    throw new AppError("Organizers cannot book their own events", 403);
  }
  if (eventDate.getTime() < Date.now()) {
    throw new AppError("Cannot book an event that has already passed", 400);
  }
  const newPayload = {
    event_id,
    tickets_booked,
    total_price,
    attendee_id: req_user_id
  };
  const result = await bookingRepository.createBookingRepo(newPayload);
  return result;
};
var getBookingService = async (req_user_id) => {
  const result = await bookingRepository.getBookingRepo(req_user_id);
  return result;
};
var cancelBookingService = async (req_user_id, bookingId) => {
  const booking = await bookingRepository.getSingleBookingRepo(
    req_user_id,
    bookingId
  );
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }
  if (Number(booking[0].attendee_id) !== Number(req_user_id)) {
    throw new AppError("Forbidden", 403);
  }
  if (booking[0].status === "cancelled") {
    throw new AppError("Conflict, booking already canceled", 409);
  }
  const eventDate = new Date(booking[0].date);
  if (eventDate.getTime() < Date.now() || eventDate.getTime() === Date.now()) {
    if (eventDate.getTime() < Date.now()) {
      throw new AppError("Can't cancel, event date already passed", 400);
    } else if (eventDate.getTime() === Date.now()) {
      throw new AppError("Can't cancel, event date already started", 400);
    }
  }
  const result = await bookingRepository.cancelBookingRepo(
    req_user_id,
    bookingId,
    booking[0].tickets_booked,
    booking[0].event.id
  );
  return result;
};
var bookingService = {
  createBookingService,
  getBookingService,
  cancelBookingService
};

// src/modules/booking/booking.controller.ts
var createBookingController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      sendResponse_default(res, {
        statusCode: 401,
        success: false,
        message: "Unauthorized"
      });
    }
    const result = await bookingService.createBookingService(req.body, userId);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var getBookingController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      sendResponse_default(res, {
        statusCode: 401,
        success: false,
        message: "Unauthorized"
      });
    }
    const result = await bookingService.getBookingService(userId);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var cancelBookingController = async (req, res) => {
  try {
    const userId = Number(req.user?.id);
    const bookingId = Number(req.params.id);
    if (!userId) {
      sendResponse_default(res, {
        statusCode: 401,
        success: false,
        message: "Unauthorized access"
      });
    }
    const result = await bookingService.cancelBookingService(userId, bookingId);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message
    });
  }
};
var bookingController = {
  createBookingController,
  getBookingController,
  cancelBookingController
};

// src/modules/booking/booking.route.ts
var router3 = Router3();
router3.post(
  "/",
  auth_middleware_default("organizer", "attendee"),
  validation_middleware_default(createBookingSchema),
  bookingController.createBookingController
);
router3.get(
  "/",
  auth_middleware_default("organizer", "attendee"),
  bookingController.getBookingController
);
router3.patch(
  "/:id/cancel",
  auth_middleware_default("organizer", "attendee"),
  bookingController.cancelBookingController
);
var bookingRoutes = router3;

// src/app.ts
var app = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventsRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.get("/", (req, res) => {
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "This is root route"
  });
});
app.use(globalErrorHandler_default);
var app_default = app;

// src/server.ts
var startServer = () => {
  try {
    initDB();
    app_default.listen(env_default.port, () => {
      console.log(`This server is running on http://localhost:${env_default.port}/`);
    });
  } catch (error) {
    console.log("Failed to connect server", error);
  }
};
startServer();
//# sourceMappingURL=server.js.map