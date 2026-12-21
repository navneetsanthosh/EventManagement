import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getmybookings, startpayment, verifypayment } from "../services/apicalls";

function PaymentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bookingdata, setbookingdata] = useState({});
  const [loading, setloading] = useState(true);
  const [secondsLeft, setsecondsLeft] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getmybookings().then((res) => {
      const item = res.data.find((b) => b.id == id && b.status === "pending");
      if (cancelled) return;
      if (item) {
        setbookingdata(item);
        setsecondsLeft(item.expires_at ? Math.max(0, Math.floor((new Date(item.expires_at).getTime() - Date.now()) / 1000)) : 900);
      } else {
        alert("Pending booking not found");
        navigate("/my-bookings");
      }
      setloading(false);
    }).catch(() => {
      if (!cancelled) {
        setloading(false);
        navigate("/my-bookings");
      }
    });
    return () => { cancelled = true; };
  }, [id, navigate]);

  useEffect(() => {
    if (!bookingdata.id) return;
    let timer = setInterval(() => {
      setsecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [bookingdata.id]);

  useEffect(() => {
    if (bookingdata.id && secondsLeft === 0) {
      alert("Your 15-minute reservation has expired. Please create a new booking.");
      navigate("/my-bookings");
    }
  }, [secondsLeft, bookingdata.id, navigate]);

  async function handlePayment() {
    if (secondsLeft <= 0) { alert('Booking expired. Please book again.'); navigate('/my-bookings'); return; }
    let res = await startpayment(bookingdata.id);
    let orderdata = res.data;
    let script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = function () {
      let options = {
        key: orderdata.key,
        amount: orderdata.amount,
        currency: "INR",
        name: "Event Management",
        description: "Event Booking",
        order_id: orderdata.order_id,
        handler: async function (response) {
          let data = {
            booking_id: orderdata.booking_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          };
          let verify = await verifypayment(data);
          if (verify.status === 200) {
            alert("Payment successful!");
            navigate(`/ticket/${id}`);
          }
        },
      };
      let payment = new window.Razorpay(options);
      payment.on("payment.failed", function () {
        alert("Payment failed. Your booking is still pending. Please try again.");
      });
      payment.open();
    };
    script.onerror = function () { alert("Unable to load payment gateway"); };
    document.body.appendChild(script);
  }

  if (loading) return <div className="payment-details-container"><p>Loading booking details...</p></div>;
  if (!bookingdata.id) return <div className="payment-details-container"><h2>Booking not found</h2></div>;

  return (
    <div className="payment-details-container">
      <h2>Payment Checkout</h2>
      <div className="payment-countdown"><span>Complete payment within</span><strong>{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</strong></div>
      <div className="payment-details-card">
        <div className="payment-event-heading"><h3>{bookingdata.event_name}</h3><span className="payment-pending-status">Pending</span></div>
        <div className="payment-info">
          <p><strong>Booking ID:</strong> {bookingdata.id}</p>
          <p><strong>Event Date:</strong> {bookingdata.event_date}</p>
          <p><strong>Venue:</strong> {bookingdata.event_venue}</p>
          <p><strong>Number of Seats:</strong> {bookingdata.seats}</p>
        </div>
        <div className="payment-amount-details">
          <div className="payment-price-row"><span>Price per ticket</span><span>₹{(bookingdata.amount / 100 / bookingdata.seats).toFixed(2)}</span></div>
          <div className="payment-price-row"><span>Number of seats</span><span>{bookingdata.seats}</span></div>
          <div className="payment-total-row"><span>Total Amount</span><h2>₹{(bookingdata.amount / 100).toFixed(2)}</h2></div>
        </div>
        <div className="payment-actions">
          <button className="pay-now-btn" onClick={handlePayment} disabled={secondsLeft <= 0}>Pay Now</button>
          <button className="back-payment-btn" onClick={() => navigate("/my-bookings")}>Back to My Bookings</button>
        </div>
      </div>
    </div>
  );
}
export default PaymentDetails;
