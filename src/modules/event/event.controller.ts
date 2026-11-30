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
      message: "Event retrieved successfully",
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

const updateEventController = async (req: Request, res: Response) => {
  try {
    const eventID = req.params.id as string;
    const result = await eventsService.updateEventService(req.body, eventID);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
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

const deleteEventController = async (req: Request, res: Response) => {
  try {
    const eventID = req.params.id as string;
    const result = await eventsService.deleteEventService(
      eventID,
      req?.user?.id,
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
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

export const eventsController = {
  createEventController,
  getEventsController,
  singleEventController,
  updateEventController,
  deleteEventController,
};
