import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { geteventdetail, getuserdetail } from "../services/apicalls";
function ViewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setevent] = useState({});
  const [user, setuser] = useState({});

  async function fetchdata() {
    
      let res = await geteventdetail(id);
      setevent(res.data);

      let userres = await getuserdetail();
      setuser(userres.data);
    
  }

  useEffect(() => {
    fetchdata();
  }, [id]);

  return (
    <div className="view-details-container">
      <div className="view-details-card">
        {event.image && (
          <div className="view-details-image">
            <img
              src={
                event.image.startsWith("http")
                  ? event.image
                  : `http://127.0.0.1:8000${event.image}`
              }
              alt={event.name}
            />
          </div>
        )}

        <div className="view-details-content">
          <h2>{event.name}</h2>{event.is_cancelled && <p className="booking-status cancelled">This event has been cancelled. Paid bookings can request a refund from My Bookings.</p>}

          <p className="event-description">{event.description}</p>

          <div className="event-details-grid">
            <div>
              <span>Venue</span>
              <h4>{event.venue}</h4>
            </div>

            <div>
              <span>Date</span>
              <h4>{event.date}</h4>
            </div>

            <div>
              <span>Time</span>
              <h4>{event.time}</h4>
            </div>

            <div>
              <span>Ticket Price</span>
              <h4>₹{event.price}</h4>
            </div>

            <div>
              <span>Total Seats</span>
              <h4>{event.total_seats}</h4>
            </div>

            <div>
              <span>Available Seats</span>
              <h4>{event.available_seats}</h4>
            </div>
          </div>

          <div className="view-details-buttons">
            {user.role === "organizer" ? (
              <>
                <button
                  className="edit-event-btn"
                  onClick={() => navigate(`/edit-event/${event.id}`)}
                >
                  Edit Event
                </button>

                <button
                  className="manage-bookings-btn"
                  onClick={() => navigate(`/manage-bookings/${event.id}`)}
                >
                  Manage Bookings
                </button>

                <button
                  className="back-btn"
                  onClick={() => navigate("/organizer")}
                >
                  Back to Dashboard
                </button>
              </>
            ) : (
              <>
                <button
                  className="book-event-btn"
                  onClick={() => navigate(`/booking/${event.id}`)}
                  disabled={
                    event.is_cancelled || !event.available_seats || event.available_seats <= 0
                  }
                >
                  {event.is_cancelled ? "Event cancelled" : "Book Tickets"}
                </button>

                <button
                  className="back-btn"
                  onClick={() => navigate("/customer")}
                >
                  Back to Events
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewDetails;


