import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Register from "./components/Register";
import Organizer from "./components/Organizer";
import Customer from "./components/Customer";
import Navbar from "./components/Navbar";
import ViewDetails from "./components/ViewDetails";
import EditEvent from "./components/EditEvent";
import CreateEvent from "./components/CreateEvent";
import ManageBookings from "./components/ManageBookings";
import ConfirmBooking from "./components/ConfirmBooking";
import PaymentDetails from "./components/PaymentDetails";
import MyBookings from "./components/MyBookings";
import Ticket from "./components/Ticket";
import Chatbot from "./components/Chatbot";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Chatbot />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/organizer" element={<Organizer />} />
        <Route path="/customer" element={<Customer />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/event/:id" element={<ViewDetails />} />
        <Route path="/edit-event/:id" element={<EditEvent />} />
        <Route path="/booking/:id" element={<ConfirmBooking />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/payment-details/:id" element={<PaymentDetails />} />
        <Route path="/manage-bookings/:id" element={<ManageBookings />} />
        <Route path="/ticket/:id" element={<Ticket />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
