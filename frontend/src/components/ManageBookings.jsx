import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { geteventbookings, geteventdetail } from '../services/apicalls'
function ManageBookings() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [event, setevent] = useState({})
    const [bookings, setbookings] = useState([])
    const [filter, setfilter] = useState('all')

    async function fetchevent() {
        let res = await geteventdetail(id)
        setevent(res.data)
    }

    async function fetchbookings() {
        let res = await geteventbookings(id)
        setbookings(res.data)
    }

    useEffect(() => {
        fetchevent()
        fetchbookings()
    }, [id])

    let completed = bookings.filter(item => item.status === 'completed')
    let pending = bookings.filter(item => item.status === 'pending')
    let tickets = completed.reduce((total, item) => total + item.seats, 0)
    let amount = completed.reduce((total, item) => total + item.amount, 0)
    let filteredbookings = bookings
    if (filter !== 'all') filteredbookings = bookings.filter(item => item.status === filter)

    return (
        <div className="manage-bookings-container">
            <div className="manage-bookings-header">
                <div><h2>Manage Bookings</h2><p>{event.name}</p></div>
                <button onClick={() => navigate('/organizer')}>Go Back</button>
            </div>
            <div className="event-booking-info">
                <div><span>Event Venue</span><h4>{event.venue || 'N/A'}</h4></div>
                <div><span>Event Date</span><h4>{event.date || 'N/A'}</h4></div>
                <div><span>Total Seats</span><h4>{event.total_seats || 0}</h4></div>
            </div>
            <div className="booking-summary">
                <div className="summary-card"><h3>{bookings.length}</h3><p>Total Bookings</p></div>
                <div className="summary-card"><h3>{completed.length}</h3><p>Completed Bookings</p></div>
                <div className="summary-card"><h3>{pending.length}</h3><p>Pending Bookings</p></div>
                <div className="summary-card"><h3>{tickets}</h3><p>Tickets Sold</p></div>
                <div className="summary-card"><h3>₹{(amount / 100).toFixed(2)}</h3><p>Amount Collected</p></div>
                <div className="summary-card"><h3>{event.available_seats ?? 0}</h3><p>Available Seats</p></div>
            </div>
            <div className="bookings-table-container">
                <div className="booking-table-header">
                    <h3>Customer Bookings</h3>
                    <select value={filter} onChange={(e) => setfilter(e.target.value)}>
                        <option value="all">All Bookings</option>
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="refund_initiated">Refund Initiated</option>
                        <option value="refunded">Refunded</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
                {filteredbookings.length > 0 ? <table className="bookings-table">
                    <thead><tr><th>Booking ID</th><th>Customer Name</th><th>Tickets</th><th>Amount</th><th>Booking Date</th><th>Status</th></tr></thead>
                    <tbody>{filteredbookings.map(item => <tr key={item.id}>
                        <td>#{item.id}</td><td>{item.username}</td><td>{item.seats}</td>
                        <td>₹{(item.amount / 100).toFixed(2)}</td>
                        <td>{new Date(item.created_at).toLocaleDateString()}</td>
                        <td><span className={`booking-status ${item.status}`}>{item.status.replace('_',' ')}</span>
                            {item.refund_status === 'initiated' && <span className="booking-status refund_initiated"> Refund Initiated</span>}
                            {item.refund_status === 'processed' && <span className="booking-status refunded"> Refunded</span>}
                            {item.refund_status === 'failed' && <span className="booking-status cancelled"> Refund Failed</span>}
                        </td>
                    </tr>)}</tbody>
                </table> : <div className="no-bookings"><h4>No Bookings Found</h4><p>There are no bookings in this category.</p></div>}
            </div>
        </div>
    )
}
export default ManageBookings
