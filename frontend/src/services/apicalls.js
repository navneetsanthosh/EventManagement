import axios from "axios";

// Register
export async function register(data) {
  let res = await axios.post("http://127.0.0.1:8000/register/", data);
  return res;
}

// Login
export async function login(data) {
  let res = await axios.post("http://127.0.0.1:8000/login/", data);
  return res;
}

// Get User Details
export async function getuserdetail() {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.get("http://127.0.0.1:8000/userdetails/", {
    headers: h,
  });
  return res;
}

// Get Events
export async function getevents() {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.get("http://127.0.0.1:8000/event/", { headers: h });
  return res;
}

// Get Single Event
export async function geteventdetail(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.get(`http://127.0.0.1:8000/event/${id}/`, {
    headers: h,
  });
  return res;
}

// Create Event
export async function createevent(data) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.post("http://127.0.0.1:8000/event/", data, {
    headers: h,
  });
  return res;
}

// Update Event
export async function updateevent(id, data) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.put(`http://127.0.0.1:8000/event/${id}/`, data, {
    headers: h,
  });
  return res;
}

// Delete Event
export async function deleteevent(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.delete(`http://127.0.0.1:8000/event/${id}/`, {
    headers: h,
  });
  return res;
}

// Create Booking
export async function booking(data) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.post("http://127.0.0.1:8000/booking/", data, {
    headers: h,
  });
  return res;
}

// Get My Bookings (Pending and Completed)
export async function getmybookings() {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.get("http://127.0.0.1:8000/booking/", {
    headers: h,
  });
  return res;
}

// Get Pending Bookings (For Existing Components)
export async function getpendingbookings() {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.get("http://127.0.0.1:8000/booking/", {
    headers: h,
  });
  return res;
}

// Start Payment
export async function startpayment(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.post(
    `http://127.0.0.1:8000/startpayment/${id}/`,
    {},
    { headers: h },
  );
  return res;
}

// Read Bookings of an Event
export async function geteventbookings(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.get(`http://127.0.0.1:8000/readbookings/${id}/`, {
    headers: h,
  });
  return res;
}

// Verify Payment
export async function verifypayment(data) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.post("http://127.0.0.1:8000/verify/", data, {
    headers: h,
  });
  return res;
}

// Cancel Booking
export async function cancelbooking(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.delete(`http://127.0.0.1:8000/cancelbooking/${id}/`, {
    headers: h,
  });
  return res;
}

export async function deletebooking(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };
  return axios.delete(`http://127.0.0.1:8000/deletebooking/${id}/`, { headers: h });
}

// Logout
export async function logout() {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };

  let res = await axios.post(
    "http://127.0.0.1:8000/logout/",
    {},
    { headers: h },
  );
  localStorage.removeItem("Token");
  return res;
}


// Get Ticket Details
export async function getticket(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };
  let res = await axios.get(`http://127.0.0.1:8000/ticket/${id}/`, { headers: h });
  return res;
}

// Request Refund
export async function requestrefund(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };
  let res = await axios.post(`http://127.0.0.1:8000/refund/${id}/`, {}, { headers: h });
  return res;
}

// Check Refund Status
export async function checkrefund() {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };
  let res = await axios.get("http://127.0.0.1:8000/checkrefund/", { headers: h });
  return res;
}

// AI Event Assistant
export async function askchatbot(message) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };
  let res = await axios.post("http://127.0.0.1:8000/chatbot/", { message }, { headers: h });
  return res;
}

// Cancel one of the signed-in organizer's events
export async function cancelevent(id) {
  let t = localStorage.getItem("Token");
  let h = { Authorization: "Token " + t };
  return await axios.post(`http://127.0.0.1:8000/event/${id}/cancel/`, {}, { headers: h });
}
