# 🤖 AI Mock Interview Platform

A full-stack MERN application that simulates real technical interviews using AI, evaluates user performance, and provides detailed feedback.

---

## 📁 Project Structure

```
ai-mock-interview/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── interviewController.js # Interview lifecycle
│   │   ├── resultController.js    # Results & analytics
│   │   └── userController.js      # User management
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protection
│   │   ├── errorMiddleware.js     # Global error handler
│   │   └── validationMiddleware.js # Input validation
│   ├── models/
│   │   ├── User.js                # User schema
│   │   ├── Interview.js           # Interview session schema
│   │   ├── Question.js            # Question schema
│   │   └── Result.js              # Evaluation result schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── interviewRoutes.js
│   │   ├── resultRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   ├── aiService.js           # Anthropic Claude API integration
│   │   └── tokenUtils.js          # JWT utilities
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express app entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── ui/
    │   │       ├── Navbar.js
    │   │       └── LoadingScreen.js
    │   ├── context/
    │   │   └── AuthContext.js     # Global auth state
    │   ├── pages/
    │   │   ├── LandingPage.js
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── DashboardPage.js   # Analytics & charts
    │   │   ├── InterviewSetupPage.js
    │   │   ├── InterviewPage.js   # Live interview chat
    │   │   ├── ResultPage.js      # Detailed results & feedback
    │   │   ├── HistoryPage.js     # Past interviews
    │   │   └── ProfilePage.js
    │   ├── services/
    │   │   └── api.js             # Axios configuration
    │   ├── App.js
    │   ├── index.js
    │   └── index.css              # Design system & global styles
    ├── .env.example
    └── package.json
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local) or MongoDB Atlas account
- Anthropic API Key (get at https://console.anthropic.com)

---

### 1. Clone / Extract the project

```bash
cd ai-mock-interview
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview
JWT_SECRET=your_long_random_secret_string_here_min_32_chars
JWT_EXPIRE=7d
ANTHROPIC_API_KEY=sk-ant-your-key-here
CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will run at `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=InterviewAI
```

Start the frontend:
```bash
npm start
```

The app will open at `http://localhost:3000`

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Express server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/ai-mock-interview` |
| `JWT_SECRET` | Secret for signing JWTs (min 32 chars) | `supersecretkey...` |
| `JWT_EXPIRE` | JWT expiry duration | `7d` |
| `ANTHROPIC_API_KEY` | Anthropic Claude API key | `sk-ant-...` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3000` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## 📡 API Routes Reference

### Auth
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login & get JWT | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| PUT | `/api/auth/profile` | Update profile | ✅ |
| PUT | `/api/auth/change-password` | Change password | ✅ |
| POST | `/api/auth/logout` | Logout | ✅ |

### Interviews
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/api/interviews/start` | Start new interview | ✅ |
| GET | `/api/interviews` | List all user interviews | ✅ |
| GET | `/api/interviews/:id` | Get single interview | ✅ |
| POST | `/api/interviews/:id/answer` | Submit answer, get next Q | ✅ |
| POST | `/api/interviews/:id/complete` | Complete & evaluate | ✅ |
| PATCH | `/api/interviews/:id/pause` | Pause interview | ✅ |
| PATCH | `/api/interviews/:id/resume` | Resume interview | ✅ |
| DELETE | `/api/interviews/:id` | Delete interview | ✅ |

### Results
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/api/results` | All user results | ✅ |
| GET | `/api/results/analytics/dashboard` | Dashboard analytics | ✅ |
| GET | `/api/results/:id` | Single result | ✅ |
| GET | `/api/results/interview/:interviewId` | Result by interview | ✅ |

---

## 🧪 API Testing (cURL Examples)

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"pass123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"pass123"}'
```

### Start Interview (use token from login)
```bash
curl -X POST http://localhost:5000/api/interviews/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"type":"mixed","difficulty":"medium","totalQuestions":5}'
```

### Submit Answer
```bash
curl -X POST http://localhost:5000/api/interviews/INTERVIEW_ID/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"answer":"My detailed answer here..."}'
```

---

## 🎨 Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication (jsonwebtoken)
- bcryptjs password hashing
- express-validator for input validation
- helmet + cors for security
- Anthropic Claude API for AI features

**Frontend:**
- React.js 18 with React Router v6
- Custom CSS design system (no UI library needed)
- Chart.js + react-chartjs-2 for analytics charts
- Axios for API calls
- react-hot-toast for notifications

---

## 🔒 Security Features

- JWT-based stateless authentication
- bcrypt password hashing (12 rounds)
- Rate limiting (100 req/15min per IP)
- Helmet.js security headers
- CORS configured for specific origins
- Input validation & sanitization on all endpoints
- Passwords never returned in API responses

---

## 🤖 AI Features

Powered by Anthropic's Claude API:

1. **Question Generation** — Dynamic questions tailored to domain, difficulty, and candidate experience
2. **Answer Evaluation** — Scores each answer on correctness (50%), clarity (25%), and depth (25%)
3. **Keyword Analysis** — Identifies which key concepts were covered or missed
4. **Overall Feedback** — Generates comprehensive post-interview analysis with:
   - Strengths and weaknesses
   - Specific improvement suggestions
   - Recommended study topics
   - Interview readiness assessment

---

## 📈 Features Summary

- ✅ JWT Authentication (register/login/logout)
- ✅ User profile with contact details
- ✅ AI-powered question generation (DSA, Full Stack, Compiler Design, Core CS)
- ✅ One-question-at-a-time interview flow
- ✅ Full conversation history stored in DB
- ✅ Per-question evaluation (correctness, clarity, depth)
- ✅ Section-wise scoring and grading
- ✅ Comprehensive AI feedback report
- ✅ Countdown timer with pause/resume
- ✅ Save & resume interview sessions
- ✅ Dashboard with performance analytics
- ✅ Score trend charts, radar chart, grade distribution
- ✅ Interview history with pagination
- ✅ Delete interviews
- ✅ Profile management & password change
- ✅ Responsive design
- ✅ Optional resume-based question personalization
