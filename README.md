# GST CONNECT – Business Portal

GST CONNECT is a React-based business portal developed to provide users with a simple interface for managing GST-related activities.

This is an educational demonstration project, not an official government GST portal.

## Features

### 1. User Authentication
- User registration and login.
- Email and password validation.
- Password hashing using Node.js crypto.
- Forgot password and password reset functionality.

### 2. Business Dashboard
- Business overview.
- Navigation to GST-related sections.
- User-friendly dashboard interface.

### 3. GST Returns Management
- Manage GST return records.
- View return types and tax periods.
- Track return status.
- Store GST return information in MongoDB.

### 4. Contact Us
- Contact form for user queries.
- Save contact details in the database.

## Technologies Used

- React.js
- React Router
- CSS
- Node.js
- Express.js
- MongoDB
- Mongoose
- Vite

## Project Structure

```text
GST-Connect/
├── backend/
│   └── server.js
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── App.css
│   ├── Home.css
│   ├── index.css
│   └── main.jsx
├── public/
├── package.json
├── index.html
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/VedanshiChoudhary/GST-Connect.git
cd GST-Connect
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MongoDB

Create a `.env` file inside the backend folder.

Add:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Never upload your actual `.env` file or database credentials to GitHub.

### 4. Start the backend

```bash
node backend/server.js
```

Backend URL: http://localhost:5000

### 5. Start the frontend

Open another terminal in the project folder:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Database Models

The project uses MongoDB with Mongoose.

- **User:** Name, email, phone, password salt and hash.
- **Contact:** Name, email, phone and message.
- **GST Return:** User ID, GSTIN, return type, period, status and amount.

## Security

- Passwords are stored as salted hashes.
- Input validation is implemented.
- Environment variables are used for database configuration.

## Project Objective

The objective of GST CONNECT is to demonstrate communication between a React frontend, Node.js backend and MongoDB database.

## Developer

**Vedanshi Chaudhary**

GitHub: https://github.com/VedanshiChoudhary

---

**Note:** This project does not directly submit GST returns or process payments through the official GST government portal.
