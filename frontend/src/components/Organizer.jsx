import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getuserdetail, getevents, cancelevent } from "../services/apicalls";

function Organizer() {
  const navigate = useNavigate();
  const [user, setuser] = useState({});
  const [events, setevents] = useState([]);

  useEffect(() => {
    Promise.all([getuserdetail(), getevents()]).then(([userres, eventres]) => {
      setuser(userres.data);
      setevents(eventres.data);
    }).catch(() => {});
  }, []);

  async function handleCancelEvent(event) {
    if (!window.confirm(`Cancel ${event.name}? Customers with paid bookings will be able to request refunds.`)) return;
    try {
      await cancelevent(event.id);
      setevents((old) => old.map((item) => item.id === event.id ? { ...item, is_cancelled: true } : item));
      window.alert("Event cancelled. Customers can request refunds from My Bookings.");
    } catch (error) {
      window.alert(error.response?.data?.msg || "Could not cancel this event.");
    }
  }

  const availableSeats = events.reduce((total, event) => total + event.available_seats, 0);
  const featuredEvent = events[0];

  return (
    <main className="dashboard-container organizer-dashboard">
      <section className="organizer-hero">
        <div className="organizer-hero-copy">
          <span className="eyebrow">ORGANIZER SPACE</span>
          <h1>Make something <span>people remember.</span></h1>
          <p>Welcome back, {user.username || "organizer"}. Your next great event starts here.</p>
          <button className="create-event-btn" onClick={() => navigate("/create-event")}>+ Create an event</button>
        </div>
        <div className="organizer-feature-card">
          <span className="feature-card-label">YOUR EVENT SNAPSHOT</span>
          {featuredEvent ? <>
            {featuredEvent.image && <img src={featuredEvent.image.startsWith("http") ? featuredEvent.image : `http://127.0.0.1:8000${featuredEvent.image}`} alt={featuredEvent.name} />}
            <strong>{featuredEvent.name}</strong>
            <small>{featuredEvent.date} · {featuredEvent.venue}</small>
          </> : <><strong>Your next event</strong><small>Create an event to get started.</small></>}
          <div className="organizer-feature-rule" />
          <span className="organizer-feature-count">{events.length} <small>events listed</small></span>
        </div>
      </section>

      <section className="organizer-overview">
        <div className="overview-heading">
          <div><span className="eyebrow">AT A GLANCE</span><h2>Your events</h2></div>
          <span className="live-indicator">● &nbsp;UP TO DATE</span>
        </div>
        <div className="organizer-stats">
          <div className="organizer-stat-card"><span className="stat-icon">✳</span><div><strong>{events.length}</strong><small>Events listed</small></div></div>
          <div className="organizer-stat-card"><span className="stat-icon">♧</span><div><strong>{availableSeats}</strong><small>Seats available</small></div></div>
          <div className="organizer-stat-card"><span className="stat-icon">＋</span><div><strong>Ready</strong><small>For your next idea</small></div></div>
        </div>
      </section>

      <section className="organizer-events-section">
        <div className="section-heading-row">
          <div><span className="eyebrow">YOUR LINEUP</span><h2>Manage your events</h2><p>Edit event details or review bookings.</p></div>
          <span className="event-count-pill">{events.length} EVENTS</span>
        </div>
        {events.length > 0 ? (
          <div className="events-grid">
            {events.map((event) => (
              <article className="event-card organizer-event-card" key={event.id}>
                <div className="organizer-event-image">
                  {event.image ? <img src={event.image.startsWith("http") ? event.image : `http://127.0.0.1:8000${event.image}`} alt={event.name} /> :
                    <div className="event-image-placeholder"><span aria-hidden="true">✳</span><small>YOUR NEXT EXPERIENCE</small></div>}
                  <span className="event-image-label">{event.is_cancelled ? "CANCELLED" : event.available_seats > 0 ? "ON SALE" : "SOLD OUT"}</span>
                </div>
                <div className="event-content">
                  <div className="event-card-topline"><span>{event.date}</span><span className="event-availability">{event.available_seats} seats left</span></div>
                  <h3>{event.name}</h3>
                  <div className="event-card-info"><span>◷ &nbsp;{event.time}</span><span>⌖ &nbsp;{event.venue}</span></div>
                  <div className="organizer-card-price"><small>TICKET PRICE</small><strong>₹{event.price}</strong></div>
                  <div className="event-actions">
                    <button className="view-btn" onClick={() => navigate(`/event/${event.id}`)}>View</button>
                    <button className="edit-btn" onClick={() => navigate(`/edit-event/${event.id}`)}>Edit</button>
                    <button className="booking-btn" onClick={() => navigate(`/manage-bookings/${event.id}`)}>Manage bookings</button>{!event.is_cancelled && <button className="cancel-booking-btn" onClick={() => handleCancelEvent(event)}>Cancel event</button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="organizer-empty"><span className="empty-icon">✳</span><h3>Your first event starts here</h3><p>Add an event and it will appear in your organizer space.</p><button className="create-event-btn" onClick={() => navigate("/create-event")}>Create your first event</button></div>
        )}
      </section>
    </main>
  );
}

export default Organizer;


