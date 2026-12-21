import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { geteventdetail, booking } from '../services/apicalls'
function Booking() {

    const { id } = useParams()
    const navigate = useNavigate()

    const [event, setevent] = useState({})
    const [seats, setseats] = useState(1)

    async function fetchevent() {
        
            let res = await geteventdetail(id)
            setevent(res.data)
        
    }

    useEffect(() => {
        fetchevent()
    }, [id])

    async function handleBooking(e) {
        e.preventDefault()

        if (seats <= 0) {
            alert("Please select valid seats")
            return
        }

        if (seats > event.available_seats) {
            alert("Not enough seats available")
            return
        }

        let data = {
            event: event.id,
            seats: seats
        }

        
            let res = await booking(data)

            navigate('/payment', {
                state: res.data
            })
        
    }

    return (
        <div className="booking-container">

            <div className="booking-box">

                <h2>Book Your Tickets</h2>
                <p className="booking-subtitle">Complete your event booking</p>

                <div className="booking-event-info">

                    <h3>{event.name}</h3>

                    <p><strong>Venue:</strong> {event.venue}</p>
                    <p><strong>Date:</strong> {event.date}</p>
                    <p><strong>Time:</strong> {event.time}</p>
                    <p><strong>Ticket Price:</strong> ₹{event.price}</p>
                    <p><strong>Available Seats:</strong> {event.available_seats}</p>

                </div>

                <form onSubmit={handleBooking}>

                    <label>Select Number of Tickets</label>

                    <input
                        type="number"
                        min="1"
                        max={event.available_seats || 1}
                        value={seats}
                        onChange={(e) => setseats(Number(e.target.value))}
                        required
                    />

                    <div className="booking-total">
                        <span>Total Amount</span>
                        <h3>₹{(Number(event.price || 0) * seats).toFixed(2)}</h3>
                    </div>

                    <button
                        type="submit"
                        disabled={!event.available_seats}
                    >
                        {event.available_seats > 0 ? "Continue to Payment" : "Sold Out"}
                    </button>

                    <button
                        type="button"
                        className="booking-back-btn"
                        onClick={() => navigate(`/event/${id}`)}
                    >
                        Go Back
                    </button>

                </form>

            </div>

        </div>
    )
}

export default Booking