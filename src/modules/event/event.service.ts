import { z } from "zod";
import { eventsRepository } from "./event.repository";
import { AppError } from "../../utils/appErrorHandler";
import { ICreateEvent, IUpdateEvent } from "../../utils/auth.validation";

const createEventService = async (
  payload: ICreateEvent,
  organizer_id: number,
) => {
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

const updateEventService = async (payload: IUpdateEvent, eventID: string) => {
  const { total_seats } = payload;

  let new_available_seats: number | undefined;
  if (total_seats !== undefined) {
    const sold_seat = await eventsRepository.findSoldTicket(eventID);

    if (total_seats < sold_seat) {
      throw new AppError(
        "Total seats cannot be less than already sold tickets",
        400,
      );
    }

    new_available_seats = total_seats - sold_seat;
  }

  const result = await eventsRepository.updateEventRepo(
    payload,
    new_available_seats,
    eventID,
  );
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
