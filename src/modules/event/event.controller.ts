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

export const eventsController = {
  createEventController,
};
