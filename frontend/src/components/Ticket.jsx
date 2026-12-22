import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getticket } from "../services/apicalls";

function Ticket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setticket] = useState({});

  async function fetchdata() {
    let res = await getticket(id);
    setticket(res.data);
  }

  useEffect(() => { fetchdata(); }, [id]);

  if (!ticket.id) return <div className="payment-details-container"><p>Loading ticket...</p></div>;

  return (
    <div className="payment-details-container">
      <div className="payment-details-card">
        <h2>Event Ticket</h2>
        <h3>{ticket.event_name}</h3>
        <p><strong>Ticket Code:</strong> {ticket.ticket_code || "Not generated"}</p>
        <p><strong>Booking ID:</strong> #{ticket.id}</p>
        <p><strong>Customer:</strong> {ticket.customer_name}</p>
        <p><strong>Date:</strong> {ticket.event_date}</p>
        <p><strong>Time:</strong> {ticket.event_time}</p>
        <p><strong>Venue:</strong> {ticket.event_venue}</p>
        <p><strong>Seats:</strong> {ticket.seats}</p>
        <p><strong>Amount:</strong> ₹{(ticket.amount / 100).toFixed(2)}</p>
        {ticket.status === "refunded" ? <h3 className="booking-status refunded">REFUNDED – INVALID TICKET</h3> : ticket.status === "refund_initiated" ? <h3 className="booking-status refund_initiated">BOOKING CANCELLED – TICKET INVALID – REFUND IN PROGRESS</h3> : <h3 className="booking-status completed">PAYMENT COMPLETED – VALID TICKET</h3>}
        <button className="back-payment-btn" onClick={() => navigate("/my-bookings")}>Back to My Bookings</button>
      </div>
    </div>
  );
}
export default Ticket;

