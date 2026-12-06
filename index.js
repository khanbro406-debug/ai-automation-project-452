import { processBookingRequest } from './src/booking.js';

export const handler = async (event) => processBookingRequest(event);
