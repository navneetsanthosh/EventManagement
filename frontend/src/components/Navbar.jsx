import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { getuserdetail, logout } from '../services/apicalls'
function Navbar() {

    const navigate = useNavigate()
    const location = useLocation()

    const [user, setuser] = useState(null)

    async function fetchuser() {
        let token = localStorage.getItem('Token')

        if (token) {
            
                let res = await getuserdetail()
                setuser(res.data)
            
        }
        else {
            setuser(null)
        }
    }

    async function handleLogout() {
        
            await logout()
        

        setuser(null)
        navigate('/')
    }

    useEffect(() => {
        fetchuser()
    }, [location])

    return (
        <nav className="navbar">
            <div className="container-fluid">

                <Link to="/" className="navbar-brand">
                    Event Management
                </Link>

                <div className="navbar-links">

                    <Link to="/" className="nav-link">Home</Link>

                    {!user && (
                        <>
                            <Link to="/" className="nav-link">Login</Link>
                            <Link to="/register" className="nav-link">Register</Link>
                        </>
                    )}

                    {user && user.role === 'customer' && (
                        <>
                            <Link to="/customer" className="nav-link">Customer</Link>
                            <button onClick={handleLogout} className="nav-link logout-btn">
                                Logout
                            </button>
                        </>
                    )}

                    {user && user.role === 'organizer' && (
                        <>
                            <Link to="/organizer" className="nav-link">Organizer</Link>
                            <button onClick={handleLogout} className="nav-link logout-btn">
                                Logout
                            </button>
                        </>
                    )}

                </div>
            </div>
        </nav>
    )
}

export default Navbar