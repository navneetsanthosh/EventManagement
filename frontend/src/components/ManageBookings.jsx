import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { geteventbookings, geteventdetail } from "../services/apicalls";

function ManageBookings() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setevent] = useState({});
  const [bookings, setbookings] = useState([]);
  const [filter, setfilter] = useState("all");
  const [loading, setloading] = useState(true);
  const [loaderror, setloaderror] = useState(false);

  useEffect(() => {
    Promise.all([geteventdetail(id), geteventbookings(id)])
      .then(([eventres, bookingsres]) => {
        setevent(eventres.data);
        setbookings(bookingsres.data);
      })
      .catch(() => setloaderror(true))
      .finally(() => setloading(false));
  }, [id]);

  const confirmed = bookings.filter((item) => item.status === "completed");
  const ticketsSold = confirmed.reduce((total, item) => total + item.seats, 0);
  const amountCollected = confirmed.reduce((total, item) => total + item.amount, 0);
  const tabs = [
    { id: "all", label: "All bookings" },
    { id: "pending", label: "Pending" },
    { id: "completed", label: "Confirmed" },
    { id: "cancelled", label: "Cancelled" },
    { id: "expired", label: "Expired" },
    { id: "refund_initiated", label: "Refund initiated" },
  ];
  const isRefundBooking = (item) => item.status === "refund_initiated" || item.status === "refunded";
  const filteredbookings = filter === "all"
    ? bookings
    : filter === "refund_initiated"
      ? bookings.filter(isRefundBooking)
      : bookings.filter((item) => item.status === filter);

  function statusLabel(item) {
    if (item.status === "completed") return "Confirmed";
    if (isRefundBooking(item)) return "Refund initiated";
    return item.status.replaceAll("_", " ");
  }

  return (
    <main className="manage-bookings-container organizer-bookings-page">
      <header className="manage-bookings-hero">
        <div>
          <span className="eyebrow">ORGANIZER SPACE</span>
          <h1>Manage bookings</h1>
          <p>{event.name || "Loading event…"}</p>
          <div className="manage-event-facts">
            <span>⌖ &nbsp;{event.venue || "Venue not set"}</span>
            <span>◷ &nbsp;{event.date || "Date not set"}</span>
            <span>{event.total_seats ?? 0} total seats</span>
          </div>
        </div>
        <button className="booking-back-btn" onClick={() => navigate("/organizer")}>← Back to events</button>
      </header>

      <section className="manage-booking-stats" aria-label="Booking summary">
        <article className="manage-booking-stat"><span>Total bookings</span><strong>{bookings.length}</strong></article>
        <article className="manage-booking-stat"><span>Tickets sold</span><strong>{ticketsSold}</strong></article>
        <article className="manage-booking-stat"><span>Amount collected</span><strong>₹{(amountCollected / 100).toFixed(2)}</strong></article>
        <article className="manage-booking-stat"><span>Seats available</span><strong>{event.available_seats ?? 0}</strong></article>
      </section>

      <section className="organizer-bookings-section">
        <div className="manage-booking-list-heading">
          <div><span className="eyebrow">CUSTOMER ACTIVITY</span><h2>Booking list</h2></div>
          <span>{filteredbookings.length} {filteredbookings.length === 1 ? "booking" : "bookings"}</span>
        </div>
        <nav className="manage-booking-filters" aria-label="Filter bookings">
          {tabs.map((tab) => {
            const count = tab.id === "all"
              ? bookings.length
              : bookings.filter((item) => tab.id === "refund_initiated" ? isRefundBooking(item) : item.status === tab.id).length;
            return <button key={tab.id} className={filter === tab.id ? "active-tab" : ""} aria-pressed={filter === tab.id} onClick={() => setfilter(tab.id)}>
              {tab.label}<span>{count}</span>
            </button>;
          })}
        </nav>

        {loading ? <div className="organizer-booking-empty" role="status">Loading bookings…</div> : loaderror ? (
          <div className="organizer-booking-empty" role="alert"><h3>Bookings could not be loaded</h3><p>Check your connection and try again.</p></div>
        ) : filteredbookings.length ? (
          <div className="organizer-booking-list">
            {filteredbookings.map((item) => {
              const customer = item.customer_name || item.username || "Customer";
              return <article className="organizer-booking-card" key={item.id}>
                <div className="organizer-booking-customer">
                  <span className="organizer-customer-avatar">{customer.charAt(0).toUpperCase()}</span>
                  <div><strong>{customer}</strong><small>Booking #{item.id} · {new Date(item.created_at).toLocaleDateString()}</small></div>
                </div>
                <div className="organizer-booking-value"><span>Tickets</span><strong>{item.seats}</strong></div>
                <div className="organizer-booking-value"><span>Amount</span><strong>₹{(item.amount / 100).toFixed(2)}</strong></div>
                <div className="organizer-booking-state"><span className={`booking-status ${item.status}`}>{statusLabel(item)}</span>{item.refund_status === "initiated" && <small>Refund request sent</small>}</div>
              </article>;
            })}
          </div>
        ) : (
          <div className="organizer-booking-empty"><span className="empty-icon">✳</span><h3>No bookings in this group</h3><p>Bookings will appear here when customers reserve seats.</p></div>
        )}
      </section>
    </main>
  );
}

export default ManageBookings;
