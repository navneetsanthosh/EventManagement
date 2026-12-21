# Event Management Platform

Django REST Framework backend + React/Vite frontend.

## Features included
- Customer/organizer registration and token login
- Organizer event CRUD and customer event discovery
- Fifteen-minute seat reservation/payment deadline
- Seat inventory reserved at booking creation and returned on cancel/expiry
- Razorpay test checkout, signature verification, tickets and refund requests
- Optional Gemini event assistant that answers using upcoming event data
- Kerala sample event data, SQLite, environment-based secrets

## Backend setup (Windows)
Open a terminal in `backend`:

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Edit `.env`:
- `DJANGO_SECRET_KEY`: long random secret
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`: Razorpay TEST credentials
- `GEMINI_API_KEY`: optional; required for AI responses. Create a key in Google AI Studio.
- `GEMINI_MODEL`: defaults to `gemini-3.8-flash`

Then:

```powershell
python manage.py migrate
python manage.py seed_events
python manage.py runserver
```

Seeded demo organizer:
- Username: `demo_organizer`
- Password: `DemoOrganizer123!`

Change this password before using the database beyond a local demo. Customers can register in the app.

## Frontend setup
Open another terminal in `frontend`:

```powershell
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Payment timer
A pending booking reserves seats for fifteen minutes. `expires_at` is stored by the API and displayed as a countdown on the payment page. The server is authoritative; the browser timer is only a display. Expired holds are cleaned when booking/payment endpoints are accessed.

Use Razorpay TEST mode only during development. Never commit `.env`, credentials, database files or uploaded media.

## AI assistant
The signed-in React app sends messages to Django `/chatbot/`. Django reads upcoming events from the database and sends their names, dates, venues, prices and available seats along with the question to Gemini. The Gemini key stays on the backend. Without a key, the assistant shows a configuration message while the rest of the app remains usable.

## Recommended next improvements before production
- Add Razorpay webhooks and payment reconciliation for delayed callbacks. A payment captured after a reservation expires needs reconciliation/refund handling.
- Add scheduled expiry cleanup (Celery/cron), automated tests and rate limiting.
- Add email/SMS booking confirmations and password reset.
- Add event categories, search/filtering, pagination and organizer verification.
- Deploy with HTTPS and production `ALLOWED_HOSTS`, CORS, secure settings and logging.
- Replace demo content with licensed event images and verified details.
