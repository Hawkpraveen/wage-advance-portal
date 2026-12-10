
# Wage Advance Portal

A full-stack application for earned wage access. Users can upload bank transactions, detect their recurring payroll, request an advance based on their earned wages, and simulate repayment.


## Live Demo

- Application: https://wage-advance.netlify.app
- Backend API: https://wage-advance-portal.onrender.com

The backend is hosted on Render's free tier, so the initial request may take longer after a period of inactivity.


## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose

## Features

- CSV upload with invalid row reporting
- Duplicate transaction prevention
- Weekly and biweekly payroll detection
- Advance limit calculation
- Server-side eligibility and amount validation
- Concurrent request protection
- Repayment simulation
- User-specific advance history

## Project Structure

- `Wage_Advance_BE` - Backend APIs and business logic
- `Wages_Advance_FE` - React frontend
- `sample-data` - Sample CSV files for testing

## Local Setup

### Backend

Navigate to the backend folder:

```bash
cd Wage_Advance_BE
npm install
```

Create a `.env` file using `.env.example`.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/wage_advance
TODAY=2026-12-01
```

Seed the two test users once:

```bash
node helpers/seed_users.js
```

Start the backend:

```bash
npm start
```

### Frontend

Open another terminal from the project root:

```bash
cd Wages_Advance_FE
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## API Endpoints

| Method | Endpoint |
|--------|----------|
| GET | /api/users |
| POST | /api/deposits/:userId/upload |
| GET | /api/payroll/:userId |
| GET | /api/advances/:userId/limit |
| POST | /api/advances/:userId/request |
| GET | /api/advances/:userId/history |
| POST | /api/advances/:id/repayment-result |

## Implementation Details

- CSV transactions are validated before insertion into MongoDB.
- SHA-256 hashes and a compound unique index prevent duplicate transactions.
- Payroll is detected based on recurring descriptions and transaction intervals.
- Advance limits are calculated on the server using integer-cent arithmetic.
- A partial unique index prevents multiple unresolved advances for the same user.
- Repayment updates are atomic, and the original amount remains unchanged.

## Expected Results

With TODAY set to 2026-12-01:

| User | Frequency | Average Pay | Available Limit |
|------|-----------|-------------|-----------------|
| User A | Biweekly | $2086.40 | $298.05 |
| User B | Weekly | $900.00 | $257.14 |

## Testing the Application

1. Select a user and upload the corresponding CSV file.
2. Verify the detected payroll and available limit.
3. Upload the same file again to check duplicate prevention.
4. Request an advance within the available limit.
5. Simulate an unsuccessful repayment.
6. Verify that new advance requests are blocked.
7. Simulate a successful repayment to restore eligibility.

## Notes

- MongoDB 6.0 or later is required for the partial index.
- The application uses a simulated business date.
- Banking responses are simulated for demonstration.
- User selection is intended for demo purposes.

## Author

Praveen Kumar E
