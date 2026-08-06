# 🎓 Uniview — Full Stack University Feedback & Analytics Platform

Uniview is a full-stack MERN application that enables universities to collect anonymous student feedback, manage complaints, conduct polls, and analyze institutional trends through an interactive analytics dashboard.

The platform promotes transparent communication between students and university management while maintaining user privacy through anonymous submissions and role-based access control.

---

# 🌐 Live Demo

**Frontend:** https://YOUR-VERCEL-URL.vercel.app

**Backend API:** https://uniview-backend.onrender.com

**Database:** MongoDB Atlas (Cloud Hosted)

---

# ✨ Features

## 👨‍🎓 Student Portal

- Secure student registration & login
- Submit anonymous complaints and feedback
- Participate in feedback polls
- Upvote existing complaints
- Comment on complaints
- Track complaint resolution status

## 👨‍💼 Admin Portal

- Manage student complaints
- Update complaint status
- Moderate feedback
- View platform analytics
- Monitor user activity

## 📊 Analytics Dashboard

- Feedback category distribution
- Complaint resolution statistics
- Poll participation analytics
- User engagement insights
- Administrative overview

---

# 🏗️ Tech Stack

## Frontend

- React 19
- Vite
- React Router
- Axios
- Recharts
- React Toastify
- CSS

## Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- REST APIs

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas (Cloud-hosted NoSQL Database)

The application is fully deployed with the frontend hosted on Vercel, the Express backend deployed on Render, and all application data securely stored in MongoDB Atlas.

## Development Tools

- Git
- GitHub
- Nodemon
- ESLint

---

# 🔒 Security

- JWT Authentication
- Protected API Routes
- Role-Based Authorization
- Environment Variables
- Secure Password Storage

---

# 📱 Responsive Design

Optimized for:

- Desktop
- Tablet
- Mobile

---

# 📂 Project Structure

```
Uniview
│
├── backend
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── server.js
│   └── package.json
│
├── frontend
│   ├── public
│   ├── src
│   │   ├── api
│   │   ├── assets
│   │   ├── components
│   │   ├── context
│   │   └── pages
│   └── package.json
│
└── README.md
```

---

# 🚀 Getting Started

## Clone the Repository

```bash
git clone https://github.com/PeterSingh12/Uniview.git
cd Uniview
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Run the backend:

```bash
npm start
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000
```

Run the frontend:

```bash
npm run dev
```

---

# 📈 Core Functionalities

- Anonymous feedback submission
- Complaint management
- Community voting system
- Poll creation & participation
- Interactive analytics dashboard
- Complaint status tracking
- Role-based authentication
- Responsive user interface

---

# 🚀 Future Enhancements

- AI-powered feedback summarization
- Sentiment analysis
- Email notifications
- Real-time notifications
- Department-wise analytics
- Export reports as PDF/Excel
- Mobile application

---

# 📄 License

This project is developed for educational and academic purposes.

---

## ⭐ If you found this project helpful, consider giving it a star!