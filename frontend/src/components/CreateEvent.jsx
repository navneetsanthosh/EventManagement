import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createevent } from "../services/apicalls";
function CreateEvent() {
  const navigate = useNavigate();

  const [event, setevent] = useState({
    name: "",
    description: "",
    venue: "",
    date: "",
    time: "",
    price: "",
    total_seats: "",
    image: null,
  });

  const [preview, setpreview] = useState(null);

  function handleChange(e) {
    if (e.target.name === "image") {
      setevent({ ...event, image: e.target.files[0] });
      setpreview(URL.createObjectURL(e.target.files[0]));
    } else {
      setevent({ ...event, [e.target.name]: e.target.value });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    let formdata = new FormData();
    formdata.append("name", event.name);
    formdata.append("description", event.description);
    formdata.append("venue", event.venue);
    formdata.append("date", event.date);
    formdata.append("time", event.time);
    formdata.append("price", event.price);
    formdata.append("total_seats", event.total_seats);

    if (event.image) {
      formdata.append("image", event.image);
    }

    
      let res = await createevent(formdata);
      alert("Event created successfully");
      navigate("/organizer");
    
  }

  return (
    <div className="create-event">
      <div className="create-event-box">
        <h2>Create Event</h2>
        <p className="create-event-subtitle">
          Add a new event to your platform
        </p>
        <form onSubmit={handleSubmit}>
          <div className="create-event-grid">
            <input
              type="text"
              name="name"
              placeholder="Event Name"
              value={event.name}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="venue"
              placeholder="Venue"
              value={event.venue}
              onChange={handleChange}
              required
            />

            <textarea
              className="full-width"
              name="description"
              placeholder="Event Description"
              value={event.description}
              onChange={handleChange}
              required
            />

            <input
              type="date"
              name="date"
              value={event.date}
              onChange={handleChange}
              required
            />

            <input
              type="time"
              name="time"
              value={event.time}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="price"
              placeholder="Ticket Price"
              value={event.price}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="total_seats"
              placeholder="Total Seats"
              value={event.total_seats}
              onChange={handleChange}
              required
            />
          </div>

          <div className="event-image-field">
            <label>Event Image</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              required
            />

            {preview && (
              <div className="event-image-preview">
                <img src={preview} alt="Event Preview" />
              </div>
            )}
          </div>

          <div className="create-event-buttons">
            <button type="submit" className="create-btn">
              Create Event
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate("/organizer")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateEvent;
