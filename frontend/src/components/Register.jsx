import React, { useState } from 'react'
import { register } from '../services/apicalls'
import { useNavigate, Link } from 'react-router-dom'
function Register() {

    const navigate = useNavigate()

    const [data, setdata] = useState({
        username: "",
        password: "",
        email: "",
        role: "customer",
        phone: ""
    })

    async function createdata(event) {
        event.preventDefault()

        
            let res = await register(data)

            console.log(res.data)

            if (res.status === 201) {
                alert("Registration successful")
                navigate('/')
            }
            else {
                alert("Registration failed")
            }
        
    }

    return (
        <div className="register-container">

            <div className="register-box">

                <h2>Create Account</h2>
                <p className="register-subtitle">Join our Event Management App</p>

                <form onSubmit={createdata}>

                    <div className="register-form-grid">

                        <div className="form-group">
                            <label>Username</label>
                            <input
                                type="text"
                                placeholder="Enter username"
                                className="form-control"
                                value={data.username}
                                onChange={(event) => setdata({...data, "username": event.target.value})}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                placeholder="Enter email"
                                className="form-control"
                                value={data.email}
                                onChange={(event) => setdata({...data, "email": event.target.value})}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                placeholder="Enter phone number"
                                className="form-control"
                                value={data.phone}
                                onChange={(event) => setdata({...data, "phone": event.target.value})}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Register As</label>
                            <select
                                className="form-control"
                                value={data.role}
                                onChange={(event) => setdata({...data, "role": event.target.value})}
                            >
                                <option value="customer">Customer</option>
                                <option value="organizer">Organizer</option>
                            </select>
                        </div>

                        <div className="form-group full-width">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="Enter password"
                                className="form-control"
                                value={data.password}
                                onChange={(event) => setdata({...data, "password": event.target.value})}
                                minLength="8"
                                required
                            />
                        </div>

                    </div>

                    <button type="submit" className="register-btn">
                        Create Account
                    </button>

                </form>

                <p className="login-link">
                    Already have an account?
                    <Link to="/"> Login</Link>
                </p>

            </div>

        </div>
    )
}

export default Register