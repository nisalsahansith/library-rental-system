# Library & Book Rental Management System

A full-stack Library and Book Rental Management System built using the MERN stack (MongoDB, Express.js, React, and Node.js).

The application allows users to browse books, search and filter the catalog, manage rental carts, and complete mock book rentals.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes for authenticated users.

### Book Catalog
- Browse the book collection.
- View individual book details.
- Search by book title, author, and description.
- Filter books by category, format, and availability.
- Pagination.
- Book cover image storage and retrieval using MongoDB GridFS.

### Rental Cart
- Add books to the cart.
- Select available book formats.
- Update book quantities.
- Remove individual items or clear the cart.
- Guest cart support for users who are not logged in.
- Merge guest cart items after login.

### Checkout and Rental Orders
- Mock checkout without real payment processing.
- Save rental orders in MongoDB.
- Calculate rental fees.
- Set a rental due date 14 days after checkout.
- View previous rental orders.

### Email Notifications
- Send rental confirmation emails using Nodemailer.
- Include rental information and order details in confirmation emails.

## Technologies Used

**Frontend**
- React
- Vite
- React Router
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Multer
- MongoDB GridFS
- Nodemailer
- Helmet
- Express Rate Limit

## Project Structure

```text
library-rental-system/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB Community Server or a MongoDB Atlas database
- Git (optional, for cloning the repository)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd library-rental-system
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/library_rental_db
JWT_SECRET=your_secure_random_secret

CLIENT_URL=http://localhost:5173

SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_app_password
EMAIL_FROM=your_email@example.com
```

Replace the example SMTP configuration with valid email provider credentials if you want to test rental confirmation emails.

For Gmail, use an appropriate Google App Password rather than your normal account password.

### 3. Seed the Book Catalog

Make sure MongoDB is running and the backend `.env` file is configured.

From the backend directory, execute:

```bash
npm run seed
```

This inserts the sample book collection into MongoDB.

The seed script creates missing books and attempts to download
and store their cover images in MongoDB GridFS.

Existing book covers are preserved. Books without an available
cover image are skipped for cover upload.

An internet connection is required when downloading cover images
from Open Library.

### 4. Start the Backend

From the backend directory:

```bash
npm run dev
```

The backend API will run at:

```text
http://localhost:5000
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

## Running the Application

Keep both terminals running:

| Application | Command | Address |
|---|---|---|
| Backend | `npm run dev` | http://localhost:5000 |
| Frontend | `npm run dev` | http://localhost:5173 |

Open the frontend address in your browser.

## Testing the Application

The following functionality can be tested manually:

1. Register a new user account.
2. Log in and log out.
3. Browse the book catalog.
4. Search for books.
5. Apply multiple catalog filters.
6. Navigate through pagination.
7. View book details and cover images.
8. Add books to the cart as a guest.
9. Add books to the cart as an authenticated user.
10. Update quantities and remove cart items.
11. Log in and verify guest cart merging.
12. Complete a mock rental checkout.
13. Verify rental order details and due dates.
14. Check rental confirmation email delivery.

## Important Configuration Notes

- MongoDB must be running and accessible through `MONGO_URI`.
- Backend and frontend environment variables must be configured separately.
- Never commit actual `.env` files or private credentials to GitHub.
- Book cover images are stored in MongoDB GridFS rather than external image URLs.
- Checkout is a mock process and does not collect real payments.
- Email delivery requires valid SMTP configuration.

## Author

Developed as a MERN Stack technical assessment project.

