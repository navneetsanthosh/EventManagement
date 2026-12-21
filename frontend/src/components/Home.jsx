import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, getuserdetail } from '../services/apicalls'
function Home() {

    const navigate = useNavigate()

    const [data, setdata] = useState({
        username: "",
        password: ""
    })

    async function createdata(event) {
        event.preventDefault()

        
            let res = await login(data)

            localStorage.setItem('Token', res.data['token'])

            let userres = await getuserdetail()

            console.log(userres.data)

            if (userres.data.role == "customer") {
                navigate("/customer")
            }
            else {
                navigate("/organizer")
            }
        
    }

    return (
        <div className="login-container">

            <div className="login-box">

                <h2>Welcome Back!</h2>
                <p className="login-subtitle">Login to your account</p>

                <form onSubmit={createdata}>

                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            placeholder="Enter your username"
                            className="form-control"
                            value={data.username}
                            onChange={(event) => setdata({...data, "username": event.target.value})}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            className="form-control"
                            value={data.password}
                            onChange={(event) => setdata({...data, "password": event.target.value})}
                            required
                        />
                    </div>

                    <button type="submit" className="login-btn">
                        Login
                    </button>

                </form>

                <div className="register-link">
                    Don't have an account?
                    <Link to="/register"> Create Account</Link>
                </div>

            </div>

        </div>
    )
}

export default Home