import { apiRequest } from "./apiClient";

export interface Showtime {
  id: string;
  cinema: string;
  time: string;
  format: string;
  price: number;
  bookedSeats: string[];
}

export interface Movie {
  id: string;
  title: string;
  genre: string;
  language: string;
  durationMinutes: number;
  rating: string;
  releaseDate: string;
  posterUrl: string;
  showtimes: Showtime[];
}

export const movieService = {
  listMovies: (params?: { language?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.language) query.set("language", params.language);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return apiRequest<{ ok: boolean; movies: Movie[] }>(
      `/api/movies${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
  },

  getMovieById: (id: string) =>
    apiRequest<{ ok: boolean; movie: Movie }>(`/api/movies/${id}`, { method: "GET" })
};
