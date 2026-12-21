import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { geteventdetail, updateevent } from '../services/apicalls'
function EditEvent() {

    const { id } = useParams()
    const navigate = useNavigate()

    const [event, setevent] = useState({
        name: '',
        description: '',
        venue: '',
        date: '',
        time: '',
        price: ''
    })

    const [image, setimage] = useState(null)
    const [preview, setpreview] = useState('')

    async function fetchevent() {
        
            let res = await geteventdetail(id)

            setevent({
                name: res.data.name,
                description: res.data.description,
                venue: res.data.venue,
                date: res.data.date,
                time: res.data.time.slice(0, 5),
                price: res.data.price
            })

            if (res.data.image) {
                setpreview(
                    res.data.image.startsWith('http')
                        ? res.data.image
                        : `http://127.0.0.1:8000${res.data.image}`
                )
            }
        
    }

    useEffect(() => {
        fetchevent()
    }, [id])

    function handleChange(e) {
        setevent({...event, [e.target.name]: e.target.value})
    }

    function handleImage(e) {
        let selectedimage = e.target.files[0]

        if (selectedimage) {
            setimage(selectedimage)
            setpreview(URL.createObjectURL(selectedimage))
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()

        let formdata = new FormData()

        formdata.append('name', event.name)
        formdata.append('description', event.description)
        formdata.append('venue', event.venue)
        formdata.append('date', event.date)
        formdata.append('time', event.time)
        formdata.append('price', event.price)

        if (image) {
            formdata.append('image', image)
        }

        
            await updateevent(id, formdata)

            alert("Event updated successfully")
            navigate('/organizer')
        
    }

    return (
        <div className="edit-event-container">

            <div className="edit-event-box">

                <h2>Edit Event</h2>
                <p className="edit-subtitle">Update your event information</p>

                <form onSubmit={handleSubmit}>

                    <div className="edit-form-grid">

                        <div className="edit-form-group">
                            <label>Event Name</label>
                            <input
                                type="text"
                                name="name"
                                value={event.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label>Venue</label>
                            <input
                                type="text"
                                name="venue"
                                value={event.venue}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group full-width">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={event.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label>Date</label>
                            <input
                                type="date"
                                name="date"
                                value={event.date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label>Time</label>
                            <input
                                type="time"
                                name="time"
                                value={event.time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label>Ticket Price</label>
                            <input
                                type="number"
                                name="price"
                                value={event.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label>Event Image</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImage}
                            />
                        </div>

                        {preview && (
                            <div className="edit-image-preview full-width">
                                <img src={preview} alt="Event preview" />
                            </div>
                        )}

                    </div>

                    <div className="edit-event-buttons">
                        <button type="submit">Update Event</button>

                        <button
                            type="button"
                            className="edit-cancel-btn"
                            onClick={() => navigate('/organizer')}
                        >
                            Cancel
                        </button>
                    </div>

                </form>

            </div>

        </div>
    )
}

export default EditEvent