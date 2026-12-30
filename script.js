(() => {
  "use strict";

  const STORAGE_KEY = "velvetreel_bookings_v1";
  const MAX_SEATS = 8;
  const CONVENIENCE_FEE_PER_TICKET = 28;
  const GST_RATE = 0.18;

  const MOVIES = [
    {
      id: "amber-horizon",
      title: "Amber Horizon",
      genre: "Sci-Fi Drama",
      language: "English",
      duration: "2h 28m",
      rating: "8.8",
      certificate: "UA 13+",
      poster: "assets/amber-horizon.jpg",
      fallbackBg: "linear-gradient(155deg, #b86634 0%, #3a1d14 60%, #141013 100%)",
      showtimes: [
        { id: "ah-1", time: "10:45 AM", theater: "PVR ICON, Lower Parel", format: "IMAX 2D", screen: "Audi 1" },
        { id: "ah-2", time: "2:15 PM", theater: "Cinepolis, Andheri West", format: "Dolby Atmos", screen: "Audi 4" },
        { id: "ah-3", time: "6:30 PM", theater: "PVR ICON, Lower Parel", format: "IMAX 2D", screen: "Audi 1" },
        { id: "ah-4", time: "9:50 PM", theater: "INOX Insignia, Nariman Point", format: "4DX", screen: "Audi 2" }
      ]
    },
    {
      id: "night-viaduct",
      title: "The Night Viaduct",
      genre: "Mystery",
      language: "English",
      duration: "2h 11m",
      rating: "8.4",
      certificate: "UA 13+",
      poster: "assets/night-viaduct.jpg",
      fallbackBg: "linear-gradient(155deg, #2d4257 0%, #15212e 60%, #0f1116 100%)",
      showtimes: [
        { id: "nv-1", time: "11:30 AM", theater: "INOX Insignia, Nariman Point", format: "2D", screen: "Audi 3" },
        { id: "nv-2", time: "4:00 PM", theater: "PVR ICON, Lower Parel", format: "Dolby Atmos", screen: "Audi 5" },
        { id: "nv-3", time: "8:15 PM", theater: "Cinepolis, Andheri West", format: "2D", screen: "Audi 2" }
      ]
    },
    {
      id: "monsoon-raga",
      title: "Monsoon Raga",
      genre: "Musical Drama",
      language: "Hindi",
      duration: "2h 04m",
      rating: "8.9",
      certificate: "U",
      poster: "assets/monsoon-raga.jpg",
      fallbackBg: "linear-gradient(155deg, #6d583d 0%, #2b323d 55%, #121216 100%)",
      showtimes: [
        { id: "mr-1", time: "1:10 PM", theater: "Regal Heritage, Colaba", format: "2D", screen: "Hall A" },
        { id: "mr-2", time: "5:20 PM", theater: "PVR ICON, Lower Parel", format: "Dolby Atmos", screen: "Audi 3" },
        { id: "mr-3", time: "7:45 PM", theater: "Regal Heritage, Colaba", format: "2D", screen: "Hall A" }
      ]
    },
    {
      id: "glass-cipher",
      title: "Glass Cipher",
      genre: "Thriller",
      language: "English",
      duration: "2h 18m",
      rating: "8.2",
      certificate: "A",
      poster: "assets/glass-cipher.jpg",
      fallbackBg: "linear-gradient(155deg, #8e242c 0%, #2a1419 55%, #121014 100%)",
      showtimes: [
        { id: "gc-1", time: "3:05 PM", theater: "Cinepolis, Andheri West", format: "Dolby Atmos", screen: "Audi 6" },
        { id: "gc-2", time: "7:10 PM", theater: "INOX Insignia, Nariman Point", format: "IMAX 2D", screen: "Audi 1" },
        { id: "gc-3", time: "10:25 PM", theater: "PVR ICON, Lower Parel", format: "4DX", screen: "Audi 2" }
      ]
    }
  ];

  const SEAT_TIERS = [
    { id: "recliner", name: "Recliner", price: 420, rows: ["A"], perRow: 8, aisleAfter: 4 },
    { id: "prime", name: "Prime", price: 260, rows: ["B", "C", "D"], perRow: 10, aisleAfter: 5 },
    { id: "classic", name: "Classic", price: 180, rows: ["E", "F", "G"], perRow: 10, aisleAfter: 5 }
  ];

  const DATES = buildDates(4);

  const state = {
    movieId: MOVIES[0].id,
    dateKey: DATES[0].key,
    showtimeId: MOVIES[0].showtimes[2].id,
    selectedSeats: [],
    bookings: loadBookings()
  };

  const els = {
    moviesGrid: document.getElementById("movies-grid"),
    movieCount: document.getElementById("movie-count"),
    dateStrip: document.getElementById("date-strip"),
    showtimeStrip: document.getElementById("showtime-strip"),
    auditoriumTitle: document.getElementById("auditorium-title"),
    auditoriumMeta: document.getElementById("auditorium-meta"),
    seatMap: document.getElementById("seat-map"),
    summaryPoster: document.getElementById("summary-poster"),
    summaryMovieTitle: document.getElementById("summary-movie-title"),
    summaryMovieMeta: document.getElementById("summary-movie-meta"),
    summaryShowMeta: document.getElementById("summary-show-meta"),
    selectedSeatChips: document.getElementById("selected-seat-chips"),
    clearSeatsBtn: document.getElementById("clear-seats-btn"),
    fareBreakdown: document.getElementById("fare-breakdown"),
    totalAmount: document.getElementById("total-amount"),
    proceedBtn: document.getElementById("proceed-btn"),
    myBookingsBtn: document.getElementById("my-bookings-btn"),
    bookingsCount: document.getElementById("bookings-count"),
    checkoutModal: document.getElementById("checkout-modal"),
    checkoutRecap: document.getElementById("checkout-recap"),
    checkoutForm: document.getElementById("checkout-form"),
    guestName: document.getElementById("guest-name"),
    guestEmail: document.getElementById("guest-email"),
    guestNameError: document.getElementById("guest-name-error"),
    guestEmailError: document.getElementById("guest-email-error"),
    ticketModal: document.getElementById("ticket-modal"),
    ticketPass: document.getElementById("ticket-pass"),
    printTicketBtn: document.getElementById("print-ticket-btn"),
    bookingsModal: document.getElementById("bookings-modal"),
    bookingsList: document.getElementById("bookings-list"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function buildDates(count) {
    const out = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const base = new Date();
    for (let i = 0; i < count; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      out.push({
        key,
        day: i === 0 ? "Today" : i === 1 ? "Tmrw" : dayNames[d.getDay()],
        num: String(d.getDate()),
        label: `${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]}`
      });
    }
    return out;
  }

  function loadBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBookings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bookings));
    } catch {
      /* Ignore storage quota errors */
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));
  }

  function formatINR(amount) {
    return `₹${Math.round(amount).toLocaleString("en-IN")}`;
  }

  function getActiveMovie() {
    return MOVIES.find((m) => m.id === state.movieId) || MOVIES[0];
  }

  function getActiveDate() {
    return DATES.find((d) => d.key === state.dateKey) || DATES[0];
  }

  function getActiveShowtime() {
    const movie = getActiveMovie();
    return movie.showtimes.find((s) => s.id === state.showtimeId) || movie.showtimes[0];
  }

  function getTierForSeat(seatId) {
    const row = seatId[0];
    return SEAT_TIERS.find((t) => t.rows.includes(row)) || SEAT_TIERS[2];
  }

  function sortSeats(seats) {
    return [...seats].sort((a, b) => {
      if (a[0] !== b[0]) return a[0].localeCompare(b[0]);
      return Number(a.slice(1)) - Number(b.slice(1));
    });
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getOccupiedSeats(movieId, dateKey, showtimeId) {
    const occupied = new Set();
    let seed = hashString(`${movieId}|${dateKey}|${showtimeId}`);
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    SEAT_TIERS.forEach((tier) => {
      tier.rows.forEach((row) => {
        for (let num = 1; num <= tier.perRow; num++) {
          const threshold = tier.id === "prime" ? 0.28 : 0.2;
          if (nextRand() < threshold) {
            occupied.add(`${row}${num}`);
          }
        }
      });
    });

    state.bookings
      .filter((b) => b.movieId === movieId && b.dateKey === dateKey && b.showtimeId === showtimeId)
      .forEach((b) => b.seats.forEach((s) => occupied.add(s)));

    return occupied;
  }

  function calculateTotals(seats) {
    const grouped = new Map();
    let subtotal = 0;

    seats.forEach((seatId) => {
      const tier = getTierForSeat(seatId);
      const current = grouped.get(tier.id) || { name: tier.name, price: tier.price, count: 0 };
      current.count += 1;
      grouped.set(tier.id, current);
      subtotal += tier.price;
    });

    const convenienceFee = seats.length * CONVENIENCE_FEE_PER_TICKET;
    const gst = Math.round(convenienceFee * GST_RATE);
    const total = subtotal + convenienceFee + gst;

    return {
      groups: Array.from(grouped.values()),
      subtotal,
      convenienceFee,
      gst,
      total
    };
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  function renderMovies() {
    els.movieCount.textContent = `${MOVIES.length} films`;
    els.moviesGrid.innerHTML = MOVIES.map((movie) => {
      const isActive = movie.id === state.movieId;
      return `
        <button
          type="button"
          class="movie-card${isActive ? " is-active" : ""}"
          data-movie-id="${escapeHtml(movie.id)}"
          role="option"
          aria-selected="${isActive}"
        >
          <div class="poster-frame" style="background: ${movie.fallbackBg}">
            <img
              src="${escapeHtml(movie.poster)}"
              alt="${escapeHtml(movie.title)} movie poster"
              class="poster-img"
              loading="lazy"
              onerror="this.style.display='none'; this.nextElementSibling.hidden=false;"
            />
            <span class="poster-fallback" hidden>${escapeHtml(movie.title)}</span>
            ${isActive ? '<span class="movie-active-tag">Selected</span>' : ""}
            <span class="poster-rating">★ ${escapeHtml(movie.rating)}</span>
          </div>
          <div class="movie-body">
            <h2 class="movie-title">${escapeHtml(movie.title)}</h2>
            <p class="movie-meta">${escapeHtml(movie.genre)} · ${escapeHtml(movie.duration)}</p>
            <div class="movie-submeta">
              <span class="cert-pill">${escapeHtml(movie.certificate)}</span>
              <span>${escapeHtml(movie.language)}</span>
            </div>
          </div>
        </button>
      `;
    }).join("");
  }

  function renderDates() {
    els.dateStrip.innerHTML = DATES.map((date) => {
      const isActive = date.key === state.dateKey;
      return `
        <button
          type="button"
          class="date-btn${isActive ? " is-active" : ""}"
          data-date-key="${escapeHtml(date.key)}"
          role="tab"
          aria-selected="${isActive}"
        >
          <span class="date-day">${escapeHtml(date.day)}</span>
          <span class="date-num">${escapeHtml(date.num)}</span>
        </button>
      `;
    }).join("");
  }

  function renderShowtimes() {
    const movie = getActiveMovie();
    els.showtimeStrip.innerHTML = movie.showtimes.map((show) => {
      const isActive = show.id === state.showtimeId;
      return `
        <button
          type="button"
          class="showtime-btn${isActive ? " is-active" : ""}"
          data-showtime-id="${escapeHtml(show.id)}"
          role="tab"
          aria-selected="${isActive}"
        >
          <span class="showtime-time">${escapeHtml(show.time)}</span>
          <span class="showtime-meta">${escapeHtml(show.format)} · ${escapeHtml(show.screen)}</span>
        </button>
      `;
    }).join("");
  }

  function renderSeatMap() {
    const movie = getActiveMovie();
    const date = getActiveDate();
    const show = getActiveShowtime();
    const occupied = getOccupiedSeats(movie.id, date.key, show.id);

    els.auditoriumTitle.textContent = show.theater;
    els.auditoriumMeta.textContent = `${movie.title} · ${show.format} (${show.screen}) · ${date.label} at ${show.time}`;

    const totalSeats = SEAT_TIERS.reduce((sum, t) => sum + t.rows.length * t.perRow, 0);
    const availableCount = totalSeats - occupied.size;
    els.auditoriumMeta.textContent += ` · ${availableCount} available`;

    els.seatMap.innerHTML = SEAT_TIERS.map((tier) => {
      const rowsHtml = tier.rows.map((row) => {
        const seatsHtml = [];
        for (let num = 1; num <= tier.perRow; num++) {
          const seatId = `${row}${num}`;
          const isOccupied = occupied.has(seatId);
          const isSelected = state.selectedSeats.includes(seatId);
          const classes = ["seat-btn"];
          if (tier.id === "recliner") classes.push("is-recliner");
          if (isSelected) classes.push("is-selected");

          seatsHtml.push(`
            <button
              type="button"
              class="${classes.join(" ")}"
              data-seat-id="${seatId}"
              aria-label="Seat ${seatId}, ${tier.name}, ${formatINR(tier.price)}${isOccupied ? ", sold" : isSelected ? ", selected" : ", available"}"
              aria-pressed="${isSelected}"
              ${isOccupied ? "disabled" : ""}
            >${num}</button>
          `);

          if (num === tier.aisleAfter) {
            seatsHtml.push('<span class="aisle-gap" aria-hidden="true"></span>');
          }
        }

        return `
          <div class="seat-row">
            <span class="row-label" aria-hidden="true">${row}</span>
            <div class="row-seats">${seatsHtml.join("")}</div>
            <span class="row-label" aria-hidden="true">${row}</span>
          </div>
        `;
      }).join("");

      return `
        <div class="tier-section">
          <div class="tier-label">
            <span>${escapeHtml(tier.name)}</span>
            <span class="tier-price">${formatINR(tier.price)}</span>
          </div>
          ${rowsHtml}
        </div>
      `;
    }).join("");
  }

  function renderSummary() {
    const movie = getActiveMovie();
    const date = getActiveDate();
    const show = getActiveShowtime();
    const sorted = sortSeats(state.selectedSeats);

    els.summaryPoster.src = movie.poster;
    els.summaryPoster.alt = `${movie.title} poster`;
    els.summaryPoster.style.display = "block";
    els.summaryMovieTitle.textContent = movie.title;
    els.summaryMovieMeta.textContent = `${movie.certificate} · ${movie.language} · ${show.format}`;
    els.summaryShowMeta.textContent = `${date.label} · ${show.time} · ${show.screen}`;

    els.clearSeatsBtn.hidden = sorted.length === 0;

    if (sorted.length === 0) {
      els.selectedSeatChips.innerHTML = '<p class="empty-hint">Click any available seat on the map to add it.</p>';
      els.fareBreakdown.innerHTML = '<div class="fare-row muted"><span>Tickets</span><span>₹0</span></div>';
      els.totalAmount.textContent = "₹0";
      els.proceedBtn.disabled = true;
      els.proceedBtn.textContent = "Select Seats to Book";
      return;
    }

    els.selectedSeatChips.innerHTML = sorted.map((seatId) => (
      `<button type="button" class="seat-chip" data-remove-seat="${seatId}" aria-label="Remove seat ${seatId}">${seatId} <span aria-hidden="true">×</span></button>`
    )).join("");

    const totals = calculateTotals(sorted);
    const tierRows = totals.groups.map((g) => `
      <div class="fare-row">
        <span>${escapeHtml(g.name)} × ${g.count}</span>
        <span>${formatINR(g.price * g.count)}</span>
      </div>
    `).join("");

    els.fareBreakdown.innerHTML = `
      ${tierRows}
      <div class="fare-row muted">
        <span>Convenience fee</span>
        <span>${formatINR(totals.convenienceFee)}</span>
      </div>
      <div class="fare-row muted">
        <span>GST (18% on fee)</span>
        <span>${formatINR(totals.gst)}</span>
      </div>
    `;

    els.totalAmount.textContent = formatINR(totals.total);
    els.proceedBtn.disabled = false;
    els.proceedBtn.textContent = `Book ${sorted.length} ${sorted.length === 1 ? "Ticket" : "Tickets"} · ${formatINR(totals.total)}`;
  }

  function renderBookingsBadge() {
    const count = state.bookings.length;
    els.bookingsCount.textContent = String(count);
    els.bookingsCount.hidden = count === 0;
  }

  function generateBookingId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return `VR-${code}`;
  }

  function generateBarcodeSvg(seedText) {
    let seed = hashString(seedText);
    const rects = [];
    let x = 0;
    while (x < 240) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const w = (seed % 3) + 1.5;
      const isBar = ((seed >>> 4) % 2) === 0;
      if (isBar && x + w <= 240) {
        rects.push(`<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="44" fill="#171412" />`);
      }
      x += w + 1.5;
    }
    return `<svg class="ticket-barcode" viewBox="0 0 240 44" aria-hidden="true">${rects.join("")}</svg>`;
  }

  function openModal(modalEl) {
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
    const anyOpen = [els.checkoutModal, els.ticketModal, els.bookingsModal].some((m) => !m.hidden);
    if (!anyOpen) document.body.style.overflow = "";
  }

  function openCheckoutModal() {
    const movie = getActiveMovie();
    const date = getActiveDate();
    const show = getActiveShowtime();
    const seats = sortSeats(state.selectedSeats);
    const totals = calculateTotals(seats);

    els.checkoutRecap.innerHTML = `
      <strong>${escapeHtml(movie.title)} (${escapeHtml(show.format)})</strong>
      <span>${escapeHtml(show.theater)} · ${escapeHtml(show.screen)}</span>
      <span>${escapeHtml(date.label)} at ${escapeHtml(show.time)}</span>
      <span>Seats: ${escapeHtml(seats.join(", "))}</span>
      <div class="recap-total">
        <span>Total Payable</span>
        <span>${formatINR(totals.total)}</span>
      </div>
    `;

    els.guestNameError.textContent = "";
    els.guestEmailError.textContent = "";
    els.guestName.classList.remove("is-invalid");
    els.guestEmail.classList.remove("is-invalid");

    openModal(els.checkoutModal);
    setTimeout(() => els.guestName.focus(), 40);
  }

  function renderTicketPass(booking) {
    els.ticketPass.innerHTML = `
      <div class="ticket-top">
        <div>
          <h3 class="ticket-movie-title">${escapeHtml(booking.movieTitle)}</h3>
          <p class="ticket-format">${escapeHtml(booking.language)} · ${escapeHtml(booking.format)} · ${escapeHtml(booking.certificate)}</p>
        </div>
        <span class="ticket-status">Confirmed</span>
      </div>
      <div class="ticket-body">
        <div class="ticket-field">
          <span>Theater</span>
          <strong>${escapeHtml(booking.theater)}</strong>
        </div>
        <div class="ticket-field">
          <span>Screen</span>
          <strong>${escapeHtml(booking.screen)}</strong>
        </div>
        <div class="ticket-field">
          <span>Date &amp; Time</span>
          <strong>${escapeHtml(booking.dateLabel)}, ${escapeHtml(booking.time)}</strong>
        </div>
        <div class="ticket-field">
          <span>Seats (${booking.seats.length})</span>
          <strong>${escapeHtml(booking.seats.join(", "))}</strong>
        </div>
        <div class="ticket-field">
          <span>Booked By</span>
          <strong>${escapeHtml(booking.guestName)}</strong>
        </div>
        <div class="ticket-field">
          <span>Total Paid</span>
          <strong>${formatINR(booking.total)}</strong>
        </div>
      </div>
      <div class="ticket-perf"></div>
      <div class="ticket-bottom">
        ${generateBarcodeSvg(booking.id)}
        <span class="ticket-id">${escapeHtml(booking.id)}</span>
      </div>
    `;
  }

  function renderBookingsModal() {
    if (state.bookings.length === 0) {
      els.bookingsList.innerHTML = '<p class="bookings-empty">No confirmed bookings yet. Select seats above to book your first show.</p>';
      return;
    }

    els.bookingsList.innerHTML = state.bookings.map((b) => `
      <article class="booking-item">
        <div class="booking-item-info">
          <h3>${escapeHtml(b.movieTitle)}</h3>
          <p>${escapeHtml(b.dateLabel)} · ${escapeHtml(b.time)} · ${escapeHtml(b.format)}</p>
          <p>Seats: ${escapeHtml(b.seats.join(", "))} · ${formatINR(b.total)} · ${escapeHtml(b.id)}</p>
        </div>
        <div class="booking-item-actions">
          <button type="button" class="btn btn-ghost" data-view-booking="${escapeHtml(b.id)}">View Pass</button>
          <button type="button" class="btn btn-danger" data-cancel-booking="${escapeHtml(b.id)}">Cancel</button>
        </div>
      </article>
    `).join("");
  }

  function renderAll() {
    renderMovies();
    renderDates();
    renderShowtimes();
    renderSeatMap();
    renderSummary();
    renderBookingsBadge();
  }

  function toggleSeat(seatId) {
    const idx = state.selectedSeats.indexOf(seatId);
    if (idx !== -1) {
      state.selectedSeats.splice(idx, 1);
    } else {
      if (state.selectedSeats.length >= MAX_SEATS) {
        showToast(`You can select up to ${MAX_SEATS} seats per booking.`);
        return;
      }
      state.selectedSeats.push(seatId);
    }
    renderSeatMap();
    renderSummary();
  }

  // Event Delegation
  els.moviesGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-movie-id]");
    if (!card) return;
    const nextId = card.dataset.movieId;
    if (nextId === state.movieId) return;
    state.movieId = nextId;
    state.showtimeId = getActiveMovie().showtimes[0].id;
    state.selectedSeats = [];
    renderAll();
  });

  els.dateStrip.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-date-key]");
    if (!btn || btn.dataset.dateKey === state.dateKey) return;
    state.dateKey = btn.dataset.dateKey;
    state.selectedSeats = [];
    renderDates();
    renderSeatMap();
    renderSummary();
  });

  els.showtimeStrip.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-showtime-id]");
    if (!btn || btn.dataset.showtimeId === state.showtimeId) return;
    state.showtimeId = btn.dataset.showtimeId;
    state.selectedSeats = [];
    renderShowtimes();
    renderSeatMap();
    renderSummary();
  });

  els.seatMap.addEventListener("click", (e) => {
    const seatBtn = e.target.closest("[data-seat-id]");
    if (!seatBtn || seatBtn.disabled) return;
    toggleSeat(seatBtn.dataset.seatId);
  });

  els.selectedSeatChips.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-remove-seat]");
    if (!chip) return;
    toggleSeat(chip.dataset.removeSeat);
  });

  els.clearSeatsBtn.addEventListener("click", () => {
    state.selectedSeats = [];
    renderSeatMap();
    renderSummary();
  });

  els.proceedBtn.addEventListener("click", () => {
    if (state.selectedSeats.length === 0) return;
    openCheckoutModal();
  });

  els.checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = els.guestName.value.trim();
    const email = els.guestEmail.value.trim();
    let valid = true;

    els.guestNameError.textContent = "";
    els.guestEmailError.textContent = "";
    els.guestName.classList.remove("is-invalid");
    els.guestEmail.classList.remove("is-invalid");

    if (name.length < 2) {
      els.guestNameError.textContent = "Please enter your full name.";
      els.guestName.classList.add("is-invalid");
      valid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      els.guestEmailError.textContent = "Please enter a valid email address.";
      els.guestEmail.classList.add("is-invalid");
      valid = false;
    }

    if (!valid) return;

    const movie = getActiveMovie();
    const date = getActiveDate();
    const show = getActiveShowtime();
    const seats = sortSeats(state.selectedSeats);
    const occupied = getOccupiedSeats(movie.id, date.key, show.id);

    if (seats.some((s) => occupied.has(s))) {
      closeModal(els.checkoutModal);
      state.selectedSeats = seats.filter((s) => !occupied.has(s));
      renderSeatMap();
      renderSummary();
      showToast("Some selected seats were just booked. Please review your selection.");
      return;
    }

    const totals = calculateTotals(seats);
    const booking = {
      id: generateBookingId(),
      movieId: movie.id,
      movieTitle: movie.title,
      language: movie.language,
      certificate: movie.certificate,
      theater: show.theater,
      screen: show.screen,
      format: show.format,
      dateKey: date.key,
      dateLabel: date.label,
      showtimeId: show.id,
      time: show.time,
      seats,
      total: totals.total,
      guestName: name,
      guestEmail: email,
      createdAt: new Date().toISOString()
    };

    state.bookings.unshift(booking);
    saveBookings();
    state.selectedSeats = [];
    els.checkoutForm.reset();

    closeModal(els.checkoutModal);
    renderAll();
    renderTicketPass(booking);
    openModal(els.ticketModal);
    showToast(`Booking confirmed — ${booking.id}`);
  });

  els.myBookingsBtn.addEventListener("click", () => {
    renderBookingsModal();
    openModal(els.bookingsModal);
  });

  els.bookingsList.addEventListener("click", (e) => {
    const viewBtn = e.target.closest("[data-view-booking]");
    if (viewBtn) {
      const booking = state.bookings.find((b) => b.id === viewBtn.dataset.viewBooking);
      if (!booking) return;
      closeModal(els.bookingsModal);
      renderTicketPass(booking);
      openModal(els.ticketModal);
      return;
    }

    const cancelBtn = e.target.closest("[data-cancel-booking]");
    if (cancelBtn) {
      const id = cancelBtn.dataset.cancelBooking;
      state.bookings = state.bookings.filter((b) => b.id !== id);
      saveBookings();
      renderBookingsModal();
      renderSeatMap();
      renderBookingsBadge();
      showToast(`Canceled booking ${id}. Seats released.`);
    }
  });

  els.printTicketBtn.addEventListener("click", () => window.print());

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      const target = document.getElementById(closeBtn.dataset.closeModal);
      if (target) closeModal(target);
      return;
    }
    if (e.target.classList.contains("modal-backdrop")) {
      closeModal(e.target);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    [els.ticketModal, els.checkoutModal, els.bookingsModal].forEach((m) => {
      if (!m.hidden) closeModal(m);
    });
  });

  els.summaryPoster.addEventListener("error", () => {
    els.summaryPoster.style.display = "none";
  });

  renderAll();
})();
