import { z } from "zod";
import { eventsRepository } from "./event.repository";
import { AppError } from "../../utils/appErrorHandler";

const createEventService = async (payload: any, organizer_id: number) => {
  const result = await eventsRepository.createEventRepo(payload, organizer_id);
  return result;
};
const getEventsService = async (payload: string) => {
  const result = await eventsRepository.getEventsRepo(payload);
  return result;
};

const singleEventService = async (eventID: string) => {
  const result = await eventsRepository.singleEventRepo(eventID);
  return result;
};

const updateEventService = async (payload: any, eventID: string) => {
  const { total_seats } = payload;

  const patchEventSchema = z
    .object({
      title: z.string().min(1),
      description: z.string(),
      category: z.string(),
      date: z.iso.datetime({ offset: true }).transform((v) => new Date(v)),
      location: z.string(),
      total_seats: z.number().int().positive(),
      price: z.number().nonnegative(),
    })
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one filed is required",
    });

  const parsedData = patchEventSchema.safeParse(payload);

  if (!parsedData.success) {
    const errorMessage = parsedData.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join(",");
    throw new AppError(errorMessage, 400);
  }

  let new_available_seats: number | undefined;
  if (total_seats > 0) {
    const sold_seat = await eventsRepository.findSoldTicket(eventID);
    new_available_seats = total_seats - sold_seat;
    console.log("new_available_seats", new_available_seats);
  }
  const new_payload = {
    ...payload,
    available_seats: new_available_seats,
  };
  const result = await eventsRepository.updateEventRepo(new_payload, eventID);
  return result;
};

const deleteEventService = async (eventID: string, req_user_id: number) => {
  const result = await eventsRepository.deleteEventRepo(eventID, req_user_id);
  return result;
};

export const eventsService = {
  createEventService,
  getEventsService,
  singleEventService,
  updateEventService,
  deleteEventService,
};
