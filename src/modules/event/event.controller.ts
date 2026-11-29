import { Request, Response } from "express";
import { eventsService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEventController = async (req: Request, res: Response) => {
  try {
    const result = await eventsService.createEventService(
      req.body,
      req.user?.id,
    );
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message,
    });
  }
};

const getEventsController = async (req: Request, res: Response) => {
  const searchQuery = req.query.search as string;
  try {
    const result = await eventsService.getEventsService(searchQuery ?? "");
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message,
    });
  }
};
const singleEventController = async (req: Request, res: Response) => {
  const eventID = req.params.id as string;
  

  try {
    const result = await eventsService.singleEventService(eventID);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message,
    });
  }
};
// singleEventController

export const eventsController = {
  createEventController,
  getEventsController,
  singleEventController,
};
