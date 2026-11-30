import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventsService } from "../event/event.service";
import { bookingService } from "./booking.service";

const createBookingController = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingService(
      req.body,
      req?.user?.id,
    );
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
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

const getBookingController = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getBookingService(req?.user?.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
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

export const bookingController = {
  createBookingController,
  getBookingController,
};
