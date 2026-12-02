import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["attendee", "organizer"]).default("attendee"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export type ISignupUser = z.infer<typeof signupSchema>;
export type ILoginUser = z.infer<typeof loginSchema>;

export const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  date: z.iso.datetime({ message: "Invalid date format" }),
  location: z.string().min(1, "Location is required"),
  total_seats: z
    .number("Total seats must be a number")
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0"),
  price: z.number("Price must be a number").min(0, "Price cannot be negative"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export type ICreateEvent = z.infer<typeof createEventSchema>;
export type IUpdateEvent = z.infer<typeof updateEventSchema>;

export const createBookingSchema = z
  .object({
    event_id: z.number().int().positive(),
    tickets_booked: z.number().int().positive(),
  })
  .strict();

export type ICreateBooking = z.infer<typeof createBookingSchema>;

export interface ICreateBookingRecord extends ICreateBooking {
  total_price: number;
  attendee_id: number;
}
