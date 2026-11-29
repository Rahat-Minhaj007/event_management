import { eventsRepository } from "./event.repository";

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

export const eventsService = {
  createEventService,
  getEventsService,
  singleEventService,
};
