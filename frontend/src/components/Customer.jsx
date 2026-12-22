import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getuserdetail, getevents } from "../services/apicalls";

function Customer() {
  const navigate = useNavigate();
  const [user, setuser] = useState({});
  const [events, setevents] = useState([]);
  const [search, setsearch] = useState("");
  const [eventsLoading, seteventsLoading] = useState(true);
  const [eventsError, seteventsError] = useState(false);

  useEffect(() => {
    getuserdetail().then((res) => setuser(res.data)).catch(() => {});
    getevents().then((res) => {
      setevents(res.data);
      seteventsError(false);
    }).catch(() => seteventsError(true)).finally(() => seteventsLoading(false));
  }, []);

  const visibleEvents = events.filter((event) =>
    `${event.name} ${event.venue} ${event.description}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const featuredEvent = visibleEvents[0];

  return (
    <main className="customer-dashboard">
      <section className="customer-hero">
        <div className="customer-hero-content">
          <p className="customer-greeting">Good to see you, {user.username || "there"}.</p>
          <span className="eyebrow">YOUR LOCAL EVENT GUIDE</span>
          <h1>Find a little more <span>to look forward to.</span></h1>
          <p>Discover local gatherings, live music and new ideas worth sharing.</p>
          <div className="hero-actions">
            <button onClick={() => document.getElementById("event-list")?.scrollIntoView({ behavior: "smooth" })}>
              Explore events
            </button>
            <button className="hero-secondary" onClick={() => navigate("/my-bookings")}>
              My bookings
            </button>
          </div>
        </div>
        <div className="customer-hero-feature">
          {featuredEvent?.image ? (
            <img src={featuredEvent.image.startsWith("http") ? featuredEvent.image : `http://127.0.0.1:8000${featuredEvent.image}`} alt={featuredEvent.name} fetchPriority="high" decoding="async" />
          ) : (
            <div className="hero-art" aria-hidden="true"><span>✳</span><span>EVENTS<br />WORTH<br />GOING TO</span></div>
          )}
          {featuredEvent && <div className="hero-feature-caption">
            <span>UP NEXT</span>
            <strong>{featuredEvent.name}</strong>
            <small>{featuredEvent.date} · {featuredEvent.venue}</small>
          </div>}
        </div>
      </section>

      <section className="discover-section" id="event-list">
        <div className="section-heading-row">
          <div>
            <span className="eyebrow">CURATED FOR YOU</span>
            <h2>Explore upcoming events</h2>
            <p>Find your next favourite thing to do.</p>
          </div>
          <label className="event-search">
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setsearch(event.target.value)} placeholder="Search events or places" aria-label="Search events or places" />
          </label>
        </div>

        {eventsLoading ? (
          <div className="no-events" role="status">Loading events…</div>
        ) : eventsError ? (
          <div className="no-events" role="alert"><h3>Events could not be loaded</h3><p>Please check your connection and try again.</p></div>
        ) : visibleEvents.length > 0 ? (
          <div className="events-grid">
            {visibleEvents.map((event) => (
              <article className="customer-event-card" key={event.id}>
                <div className="customer-event-image">
                  {event.image ? (
                    <img src={event.image.startsWith("http") ? event.image : `http://127.0.0.1:8000${event.image}`} alt={event.name} loading="lazy" decoding="async" />
                  ) : (
                    <div className="event-image-placeholder"><span aria-hidden="true">✳</span><small>AN EXPERIENCE TO REMEMBER</small></div>
                  )}
                  <span className="event-image-label">{event.is_cancelled ? "CANCELLED" : event.available_seats > 0 ? "UPCOMING" : "SOLD OUT"}</span>
                </div>
                <div className="customer-event-content">
                  <div className="event-card-topline">
                    <span>{event.date}</span>
                    <span className="event-availability">{event.available_seats} seats left</span>
                  </div>
                  <h3>{event.name}</h3>
                  <p className="event-description">{event.description}</p>
                  <div className="event-card-info">
                    <span>◷ &nbsp;{event.time}</span>
                    <span>⌖ &nbsp;{event.venue}</span>
                  </div>
                  <div className="event-card-footer">
                    <div><small>FROM</small><strong>₹{event.price}</strong></div>
                    <div className="customer-event-buttons">
                      <button className="view-details-btn" onClick={() => navigate(`/event/${event.id}`)}>Details</button>
                      <button className="book-now-btn" onClick={() => navigate(`/booking/${event.id}`)} disabled={event.is_cancelled || event.available_seats <= 0}>
                        {event.is_cancelled ? "Event cancelled" : event.available_seats <= 0 ? "Sold out" : "Book now"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="no-events"><span className="empty-icon">✳</span><h3>No events found</h3><p>Try another search, or check back soon for new events.</p></div>
        )}
      </section>
    </main>
  );
}

export default Customer;

