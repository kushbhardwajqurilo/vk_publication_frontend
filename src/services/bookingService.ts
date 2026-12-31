import { apiRequest } from "./apiClient";

export interface Booking {
  id: string;
  userId: string;
  movieId: string;
  showtimeId: string;
  seats: string[];
  totalAmount: number;
  status: "confirmed" | "cancelled";
  createdAt: string;
}

export const bookingService = {
  getMyBookings: () =>
    apiRequest<{ ok: boolean; bookings: Booking[] }>("/api/bookings", { method: "GET" }),

  createBooking: (payload: { movieId: string; showtimeId: string; seats: string[] }) =>
    apiRequest<{ ok: boolean; booking: Booking; message: string }>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  cancelBooking: (id: string) =>
    apiRequest<{ ok: boolean; booking: Booking; message: string }>(
      `/api/bookings/${id}/cancel`,
      { method: "PATCH" }
    )
};
