# ShowTime — Movie Ticket Booking Frontend

A responsive Next.js + TypeScript + Tailwind CSS starter for a fictional movie-ticket booking brand.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Included in this starter
- Responsive dark cinematic homepage
- ShowTime brand header and navigation
- City selector (demo state)
- Search by movie title, genre, or language
- Genre filters
- Fictional movie cards with ratings and details
- Favorite toggle
- Movie detail modal
- Demo offer-code copy interaction
- Mobile navigation
- Toast feedback for demo actions

## Important
This is a frontend prototype. Login, real show schedules, seat selection, bookings, payments, ticket QR generation, and admin management are not connected yet. Movie titles and sample ratings are fictional. Poster/hero photos load from Unsplash URLs and require an internet connection.

## Next development stage
Connect the frontend to the Node.js + Express + MongoDB + Redis backend:
1. Authentication
2. City, cinema, movie and show APIs
3. Live seat availability
4. Atomic seat locking
5. Payment gateway and verified webhooks
6. Ticket generation and QR validation
