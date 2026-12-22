import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getmybookings, cancelbooking, deletebooking, requestrefund, checkrefund } from "../services/apicalls";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setbookings] = useState([]);
  const [activeTab, setactiveTab] = useState("all");
  const tabs = [
    { id: "all", label: "All" }, { id: "pending", label: "Pending" },
    { id: "completed", label: "Confirmed" }, { id: "expired", label: "Expired" },
    { id: "cancelled", label: "Cancelled" }, { id: "refund_initiated", label: "Refund initiated" },
  ];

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
    if (window.confirm("Cancel this paid booking and request a full refund through Razorpay?")) {
      const res = await requestrefund(id);
      alert(res.data.msg);
      await fetchdata();
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Remove this closed booking from your booking history?")) {
      try {
        await deletebooking(id);
        await fetchdata();
      } catch (error) {
        alert(error.response?.data?.msg || "This booking could not be removed.");
      }
    }
  }

  function statusMessage(item) {
    if (item.status === "pending") return "Payment is required to confirm your booking.";
    if (item.status === "completed") return "✓ Payment completed. Your booking is confirmed!";
    if (item.status === "expired") return "This booking expired and its seat hold was released.";
    if (item.status === "cancelled") return "This booking has been cancelled.";
    if (item.status === "refund_initiated") return "Refund initiated. Please wait for the refund process. Your ticket is unavailable.";
    if (item.status === "refunded") return "Refund completed. Your booking is refunded and the ticket is cancelled.";
    return "";
  }

  function statusLabel(item) {
    if (item.status === "completed") return "Confirmed";
    return item.status.replaceAll("_", " ");
  }

  const isRefundBooking = (item) => item.status === "refund_initiated" || item.status === "refunded";
  const filteredbookings = activeTab === "all" ? bookings : activeTab === "refund_initiated" ? bookings.filter(isRefundBooking) : bookings.filter((item) => item.status === activeTab);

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
        {tabs.map((tab) => (
          <button key={tab.id} className={activeTab === tab.id ? "active-tab" : ""} aria-pressed={activeTab === tab.id} onClick={() => setactiveTab(tab.id)}>
            {tab.label}
            <span>{tab.id === "all" ? bookings.length : bookings.filter((item) => tab.id === "refund_initiated" ? isRefundBooking(item) : item.status === tab.id).length}</span>
          </button>
        ))}
      </nav>

      <section className="booking-list">
        {filteredbookings.length > 0 ? filteredbookings.map((item) => (
          <article className="my-booking-card" key={item.id}>
            <div className="my-booking-image">
              {item.event_image ? <img src={item.event_image.startsWith("http") ? item.event_image : `http://127.0.0.1:8000${item.event_image}`} alt={item.event_name} loading="lazy" decoding="async" /> :
                <div className="event-image-placeholder"><span aria-hidden="true">✳</span><small>EVENT BOOKING</small></div>}
            </div>
            <div className="my-booking-details">
              <span className="eyebrow">BOOKING #{item.id}</span>
              <h2>{item.event_name}</h2>{item.event_is_cancelled && <p className="booking-status cancelled">Event cancelled — a paid booking can be refunded below.</p>}
              <p>{item.event_date} <span aria-hidden="true">·</span> {item.event_time}</p>
              <p>{item.event_venue}</p>
              <div className="my-booking-meta">
                <span>{item.seats} {item.seats === 1 ? "ticket" : "tickets"}</span>
                <span>₹{(item.amount / 100).toFixed(2)}</span>
              </div>
            </div>
            <div className="my-booking-actions">
              <span className={`booking-status ${item.status}`}>{statusLabel(item)}</span>
              <p className={`booking-action-message ${item.status}`}>{statusMessage(item)}</p>
              {item.status === "pending" && <>
                <button className="proceed-payment-btn" onClick={() => navigate(`/payment-details/${item.id}`)}>Proceed to payment →</button>
                <button className="cancel-booking-btn" onClick={() => handleCancel(item.id)}>Cancel booking</button>
              </>}
              {item.status === "completed" && <>
                <button className="proceed-payment-btn view-ticket-btn" onClick={() => navigate(`/ticket/${item.id}`)}>View ticket</button>
                <button className="cancel-booking-btn" onClick={() => handleRefund(item.id)}>Cancel &amp; initiate refund</button>
              </>}
              {(item.status === "cancelled" || item.status === "expired" || item.status === "refunded") && <button className="delete-booking-btn" onClick={() => handleDelete(item.id)}>Delete booking</button>}
              {item.refund_status === "failed" && <small className="refund-note">Refund could not be completed.</small>}
            </div>
          </article>
        )) : (
          <div className="no-bookings"><span className="empty-icon">✳</span><h2>{activeTab === "all" ? "No bookings yet" : `No ${tabs.find((tab) => tab.id === activeTab)?.label.toLowerCase()} bookings`}</h2><p>Your bookings will appear here once you reserve an event.</p><button className="explore-events-btn" onClick={() => navigate("/customer")}>Explore events</button></div>
        )}
      </section>
    </main>
  );
}

export default MyBookings;



