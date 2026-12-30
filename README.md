# VelvetReel — Movie Ticket Booking

A responsive movie ticket booking web application built with pure HTML, CSS, and JavaScript.

## Features

- **Now Showing Grid**: Four films with poster artwork (plus gradient fallback), ratings, certificates, runtime, and language.
- **Date & Showtime Selection**: Four-day date strip and format/screen showtime pills (`IMAX 2D`, `Dolby Atmos`, `4DX`, `2D`).
- **Interactive Auditorium Seat Map**: Curved screen indicator, three pricing tiers (**Recliner ₹420**, **Prime ₹260**, **Classic ₹180**), center aisle gap, max 8 seats per booking, and deterministic per-show occupied seats.
- **Live Booking Summary**: Selected seat chips, tier subtotals, convenience fee (`₹28/ticket`), 18% GST on the fee, and payable total.
- **Digital E-Ticket & My Bookings**: Checkout validation, printable perforated e-ticket with a `VR-` booking ID and SVG barcode, persisted in `localStorage` with pass view and cancellation (frees seats immediately).

## Project Structure

```text
movie-ticket-booking/
├── index.html          # Semantic layout, modals, print-ready e-ticket & inline SVG favicon
├── style.css           # Responsive cinema theme, seat map UI & print styles
├── script.js           # Booking state, seat map, fare/GST calc, localStorage & barcode
├── netlify.toml        # Netlify static publish & headers configuration
└── assets/             # Poster artwork
    ├── amber-horizon.jpg
    ├── glass-cipher.jpg
    ├── monsoon-raga.jpg
    └── night-viaduct.jpg
```

## Run Locally

Open `index.html` directly in any browser—no build step or server required.

## Deploy on Netlify

1. Push this repository to GitHub.
2. Sign in to [Netlify](https://app.netlify.com/) and click **Add new site → Import an existing project**.
3. Choose **GitHub** and select this repository.
4. Keep the settings detected from `netlify.toml`:
   - **Build command**: *(leave empty)*
   - **Publish directory**: `.`
5. Click **Deploy site**. Every subsequent push to `main` redeploys automatically.
