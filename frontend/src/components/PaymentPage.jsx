import React, { useState, useEffect } from "react";
import {
  getpendingbookings,
  startpayment,
  verifypayment,
  cancelbooking,
} from "../services/apicalls";
function PaymentPage() {
  const [pending, setpending] = useState([]);

  async function fetchdata() {
    
      let res = await getpendingbookings();
      setpending(res.data);
    
  }

  useEffect(() => {
    fetchdata();
  }, []);

  async function handlePayNow(item) {
    
      let res = await startpayment(item.id);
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

              await verifypayment(data);

              alert("Payment successful");
              fetchdata();
            
          },
        };

        let payment = new window.Razorpay(options);
        payment.open();
      };

      script.onerror = function () {
        alert("Unable to load payment gateway");
      };

      document.body.appendChild(script);
    
  }

  async function handleCancel(id) {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      
        await cancelbooking(id);
        alert("Booking cancelled successfully");
        fetchdata();
      
    }
  }

  return (
    <div className="payment-page-container">
      <h2>My Pending Bookings</h2>

      {pending.length > 0 ? (
        <div className="pending-bookings-grid">
          {pending.map((item) => (
            <div className="pending-booking-card" key={item.id}>
              <div className="pending-card-heading">
                <h3>{item.event_name}</h3>
                <span className="pending-status">Pending</span>
              </div>

              <p>
                <strong>Date:</strong> {item.event_date}
              </p>
              <p>
                <strong>Venue:</strong> {item.event_venue}
              </p>
              <p>
                <strong>Seats:</strong> {item.seats}
              </p>

              <div className="pending-amount">
                <span>Total Amount</span>
                <h3>₹{(item.amount / 100).toFixed(2)}</h3>
              </div>

              <div className="pending-buttons">
                <button
                  className="pay-now-btn"
                  onClick={() => handlePayNow(item)}
                >
                  Pay Now
                </button>

                <button
                  className="cancel-booking-btn"
                  onClick={() => handleCancel(item.id)}
                >
                  Cancel Booking
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-pending">No pending bookings available.</p>
      )}
    </div>
  );
}

export default PaymentPage;
