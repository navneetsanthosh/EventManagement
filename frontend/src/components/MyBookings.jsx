import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getmybookings, cancelbooking, requestrefund, checkrefund } from "../services/apicalls";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setbookings] = useState([]);
  const [activeTab, setactiveTab] = useState("pending");

  async function fetchdata() {
    await checkrefund();
    const res = await getmybookings();
    setbookings(res.data);
  }

  useEffect(() => {
    checkrefund().then(() => getmybookings()).then((res) => setbookings(res.data)).catch(() => {});
  }, []);

  async function handleCancel(id) {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      await cancelbooking(id);
      await fetchdata();
    }
  }

  async function handleRefund(id) {
    if (window.confirm("Do you want to request a full refund?")) {
      const res = await requestrefund(id);
      alert(res.data.msg);
      await fetchdata();
    }
  }

  const filteredbookings = bookings.filter((item) => {
    if (activeTab === "completed") return item.status === "completed" || item.status === "refund_initiated";
    return item.status === activeTab;
  });

  return (
    <main className="my-bookings-container my-bookings-page">
      <header className="my-bookings-page-header">
        <div>
          <span className="eyebrow">YOUR EVENT PLANS</span>
          <h1>My bookings</h1>
          <p>Tickets, payment details, and updates for your events.</p>
        </div>
        <button className="explore-events-btn" onClick={() => navigate("/customer")}>Explore events</button>
      </header>

      <nav className="booking-tabs" aria-label="Filter bookings">
        {["pending", "completed", "cancelled", "refunded"].map((tab) => (
          <button key={tab} className={activeTab === tab ? "active-tab" : ""} onClick={() => setactiveTab(tab)}>
            {tab[0].toUpperCase() + tab.slice(1)}
            <span>{bookings.filter((item) => tab === "completed" ? item.status === "completed" || item.status === "refund_initiated" : item.status === tab).length}</span>
          </button>
        ))}
      </nav>

      <section className="booking-list">
        {filteredbookings.length > 0 ? filteredbookings.map((item) => (
          <article className="my-booking-card" key={item.id}>
            <div className="my-booking-image">
              {item.event_image ? <img src={item.event_image.startsWith("http") ? item.event_image : `http://127.0.0.1:8000${item.event_image}`} alt={item.event_name} /> :
                <div className="event-image-placeholder"><span aria-hidden="true">✳</span><small>EVENT BOOKING</small></div>}
            </div>
            <div className="my-booking-details">
              <span className="eyebrow">BOOKING #{item.id}</span>
              <h2>{item.event_name}</h2>
              <p>{item.event_date} <span aria-hidden="true">·</span> {item.event_time}</p>
              <p>{item.event_venue}</p>
              <div className="my-booking-meta">
                <span>{item.seats} {item.seats === 1 ? "seat" : "seats"}</span>
                <span>₹{(item.amount / 100).toFixed(2)}</span>
              </div>
            </div>
            <div className="my-booking-actions">
              <span className={`booking-status ${item.status}`}>{item.status.replaceAll("_", " ")}</span>
              {item.status === "pending" && <>
                <button className="proceed-payment-btn" onClick={() => navigate(`/payment-details/${item.id}`)}>Proceed to payment</button>
                <button className="cancel-booking-btn" onClick={() => handleCancel(item.id)}>Cancel booking</button>
              </>}
              {(item.status === "completed" || item.status === "refund_initiated") && <>
                <button className="proceed-payment-btn" onClick={() => navigate(`/ticket/${item.id}`)}>View ticket</button>
                {item.refund_status !== "initiated" && <button className="cancel-booking-btn" onClick={() => handleRefund(item.id)}>Request refund</button>}
              </>}
              {item.status === "refunded" && <button className="proceed-payment-btn" onClick={() => navigate(`/ticket/${item.id}`)}>View refunded ticket</button>}
              {item.refund_status === "failed" && <small className="refund-note">Refund could not be completed.</small>}
            </div>
          </article>
        )) : (
          <div className="no-bookings"><span className="empty-icon">✳</span><h2>No {activeTab} bookings yet</h2><p>Your bookings will appear here once you reserve an event.</p><button className="explore-events-btn" onClick={() => navigate("/customer")}>Explore events</button></div>
        )}
      </section>
    </main>
  );
}

export default MyBookings;
