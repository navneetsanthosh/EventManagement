import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { geteventdetail, booking } from "../services/apicalls";

function ConfirmBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setevent] = useState({});
  const [seats, setseats] = useState(1);

  useEffect(() => {
    geteventdetail(id).then((res) => setevent(res.data)).catch(() => {});
  }, [id]);

  async function handleBooking() {
    if (seats <= 0 || seats > event.available_seats) {
      alert("Enter a valid number of seats");
      return;
    }

    await booking({ event: event.id, seats });
    alert("Booking created successfully");
    navigate("/my-bookings");
  }

  if (!event.id) {
    return <main className="confirm-booking-container"><p>Loading event details…</p></main>;
  }

  return (
    <main className="confirm-booking-container booking-review-page">
      <header className="booking-review-heading">
        <span className="eyebrow">ALMOST THERE</span>
        <h1>Review your booking</h1>
        <p>Check the event details and choose how many seats you need.</p>
      </header>

      <div className="booking-review-card">
        <section className="booking-review-event">
          <div className="booking-review-banner">
            {event.image ? (
              <img src={event.image.startsWith("http") ? event.image : `http://127.0.0.1:8000${event.image}`} alt={event.name} fetchPriority="high" decoding="async" />
            ) : (
              <div className="event-image-placeholder"><span aria-hidden="true">✳</span><small>AN EXPERIENCE TO REMEMBER</small></div>
            )}
          </div>
          <div className="booking-review-event-copy">
            <span className="eyebrow">EVENT DETAILS</span>
            <h2>{event.name}</h2>
            <div className="booking-event-facts">
              <p><strong>Date</strong><span>{event.date}</span></p>
              <p><strong>Time</strong><span>{event.time}</span></p>
              <p><strong>Venue</strong><span>{event.venue}</span></p>
              <p><strong>Available seats</strong><span>{event.available_seats}</span></p>
            </div>
          </div>
        </section>

        <aside className="booking-review-summary">
          <span className="eyebrow">YOUR ORDER</span>
          <h2>Booking summary</h2>
          <label htmlFor="seat-count">Number of seats</label>
          <input
            id="seat-count"
            type="number"
            min="1"
            max={event.available_seats}
            value={seats}
            onChange={(e) => setseats(Number(e.target.value))}
          />
          <div className="booking-review-price"><span>Price per seat</span><strong>₹{event.price}</strong></div>
          <div className="booking-review-total"><span>Total</span><strong>₹{(Number(event.price || 0) * seats).toFixed(2)}</strong></div>
          <div className="booking-review-actions">
            <button className="confirm-booking-btn" onClick={handleBooking} disabled={event.available_seats <= 0}>Book ticket</button>
            <button className="back-booking-btn" onClick={() => navigate("/customer")}>Back to events</button>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default ConfirmBooking;
