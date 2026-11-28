import { eventsRepository } from "./event.repository";
const createEventService = async (payload: any, organizer_id: number) => {
  const result = await eventsRepository.createEventRepo(payload,organizer_id);
  return result;
};

export const eventsService = {
  createEventService,
};
