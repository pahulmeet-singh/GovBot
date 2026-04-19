# E-Governance Chatbot

Full-stack chatbot for Indian e-governance queries, built with React, Vite, Node.js, Express, MongoDB, and Groq.

The app uses a hybrid response flow:
- It first checks a curated FAQ database for fast, reliable answers.
- If no FAQ matches, it falls back to a streamed LLM response from Groq.

Users can register, chat, revisit old sessions, export conversations, rate responses, and use Hindi/English UI switching. FAQs are stored in MongoDB, and admins can manage them through a separate panel.

## Highlights

- JWT-based authentication with login and registration
- FAQ-first answer pipeline with Groq fallback
- Streaming bot responses over Server-Sent Events
- Chat history with session reload and delete
- Hover actions for copy and feedback
- Reversible thumbs up/down feedback
- Hindi/English interface toggle
- Voice input via the browser Speech Recognition API
- Export chat to a print-friendly PDF view
- Admin-only FAQ Admin entry in the frontend navbar and route guard

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| AI | Groq SDK (`llama-3.3-70b-versatile`) |

## How It Works

1. A logged-in user sends a message from the chat UI.
2. The backend checks MongoDB FAQs using keyword and regex matching.
3. If a match is found, the app returns a normal JSON FAQ response.
4. If no match is found, the backend streams a Groq response back to the frontend.
5. Messages are stored in MongoDB as chat sessions.
6. Users can later reload a session, delete it, export it, or submit feedback on bot messages.

## Project Structure

```text
govbot_v2/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   └── faqController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── ChatHistory.js
│   │   ├── FAQ.js
│   │   ├── Feedback.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── chatRoutes.js
│   │   ├── faqRoutes.js
│   │   └── feedbackRoutes.js
│   ├── services/
│   │   ├── faqService.js
│   │   └── groqService.js
│   ├── seedFAQs.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── chatApi.js
│   │   ├── components/
│   │   │   ├── ChatBox.jsx
│   │   │   ├── ChatMessage.jsx
│   │   │   ├── ExportPDF.jsx
│   │   │   ├── InputBar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── LanguageContext.jsx
│   │   ├── pages/
│   │   │   ├── ChatPage.jsx
│   │   │   ├── FAQAdminPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── README.md
└── STUDY_GUIDE.md
```

## Features

### User Features

- Register and log in
- Start a new chat session
- Ask questions about Aadhaar, PAN, passport, tax, schemes, DigiLocker, and similar topics
- Receive either FAQ-based or AI-generated answers
- Watch AI responses stream live
- Reload previous chat sessions from the sidebar
- Delete chat sessions from the sidebar
- Copy bot messages
- Like or dislike bot messages, then undo or switch that choice later
- Use voice input in supported browsers
- Export a conversation as a styled printable PDF
- Switch the UI between English and Hindi

### Admin Features

- Access the FAQ Admin panel from the navbar if the logged-in user role is `admin`
- Add FAQs manually from the admin panel with question, answer, keywords, and category
- Delete FAQs from the admin panel

## Roles and Access

The `User` model includes a `role` field with two values:
- `user`
- `admin`

Current behavior:
- All authenticated users can access `/chat`
- Only admins see the `FAQ Admin` button in the frontend navbar
- The frontend route `/admin/faq` is guarded for admins

Important:
- The backend FAQ create/delete endpoints are currently protected by authentication, but not by a backend admin-role check yet
- For production use, add role-based authorization on the backend as well

## Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster or local MongoDB instance
- Groq API key

### 1. Clone and install

```bash
git clone <your-repo-url>
cd govbot_v2
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### 2. Create the backend environment file

Create `backend/.env` with:

```env
MONGO_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
JWT_SECRET=your_long_random_secret
PORT=5000
ALLOWED_ORIGINS=http://localhost:5173
```

Where to get these values:
- `MONGO_URI`: MongoDB Atlas -> Connect -> Drivers
- `GROQ_API_KEY`: [Groq Console](https://console.groq.com/keys)
- `JWT_SECRET`: any long random string you generate yourself
- `ALLOWED_ORIGINS`: comma-separated frontend origins allowed to call the API

### 3. Optional frontend environment file

Create `frontend/.env` if you want the frontend to call a deployed backend directly:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Notes:
- For local development, this is optional because Vite already proxies `/api` to the backend
- For production deployments on separate domains, set `VITE_API_BASE_URL` to your backend base URL

### 4. Run the backend

```bash
cd backend
npm run dev
```

The backend runs on `http://localhost:5000`.

### 5. Run the frontend

```bash
cd frontend
npm run dev
```

The frontend runs on `http://localhost:5173`.

The Vite dev server proxies `/api` requests to `http://localhost:5000`.

## Deploying to Vercel

The simplest deployment setup for this project is:
- one Vercel project rooted at `frontend/`
- one Vercel project rooted at `backend/`

### Frontend Vercel env vars

```env
VITE_API_BASE_URL=https://your-backend-project.vercel.app
```

### Backend Vercel env vars

```env
MONGO_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
JWT_SECRET=your_long_random_secret
ALLOWED_ORIGINS=https://your-frontend-project.vercel.app
```

If you want preview deployments to work too, you can provide multiple frontend origins:

```env
ALLOWED_ORIGINS=https://your-frontend-project.vercel.app,https://your-frontend-preview.vercel.app
```

Notes:
- `frontend/vercel.json` handles React Router rewrites for routes like `/chat` and `/admin/faq`
- `backend/vercel.json` rewrites all backend requests to the serverless entry at `backend/api/index.js`
- the frontend now reads `VITE_API_BASE_URL` in production-friendly API calls
- the backend no longer hardcodes `localhost` for CORS or streaming headers
- local development still uses `backend/server.js`, while Vercel uses the exported Express app

## Seeding Sample FAQs

FAQs are stored in MongoDB. The chatbot does not read answers directly from `seedFAQs.js` at runtime.

`seedFAQs.js` is optional starter data for the FAQ collection. Use it if you want a working demo immediately, or skip it and add FAQs manually from the admin panel.

To populate the FAQ collection with starter entries:

```bash
cd backend
node seedFAQs.js
```

This script:
- connects to MongoDB
- clears existing FAQs
- inserts a sample set of e-governance FAQs

If you prefer manual setup instead:
- log in as an admin
- open the FAQ Admin panel
- add questions and answers directly from the UI

## API Overview

### Auth

| Method | Route | Description | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Login and receive JWT | No |

### Chat

| Method | Route | Description | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/chat/message` | Send a message, return FAQ or stream AI reply | Yes |
| `GET` | `/api/chat/history` | List chat sessions for the current user | Yes |
| `GET` | `/api/chat/session/:sessionId` | Load a full chat session | Yes |
| `DELETE` | `/api/chat/session/:sessionId` | Delete a chat session | Yes |

### FAQ

| Method | Route | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/faq` | Fetch all FAQs | No |
| `POST` | `/api/faq` | Add a new FAQ | Yes |
| `DELETE` | `/api/faq/:id` | Delete an FAQ | Yes |

### Feedback

| Method | Route | Description | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/feedback` | Save, switch, or clear feedback for a bot message | Yes |
| `GET` | `/api/feedback` | Fetch all feedback records | Yes |

## Frontend Notes

- Auth state is stored in `localStorage` through `AuthContext`
- Language strings live in `LanguageContext`
- Message sending uses `fetch` for streaming and Axios for standard requests
- Feedback and copy actions appear on hover for bot messages
- The sidebar loads sessions automatically and supports delete-on-hover
- Voice input relies on `window.SpeechRecognition` / `webkitSpeechRecognition`

## Data Models

### User

- `name`
- `email`
- `password`
- `role`

### FAQ

- `question`
- `answer`
- `keywords`
- `category`

### ChatHistory

- `userId`
- `messages[]`
- `sessionTitle`
- timestamps

### Feedback

- `userId`
- `sessionId`
- `messageContent`
- `userQuestion`
- `rating`
- `source`

## Recent Improvements

- Fixed env loading and Groq client initialization so backend startup is more reliable
- Replaced loud feedback emojis with quieter gray hover icons
- Made feedback reversible instead of one-time only
- Made feedback buttons appear only on hover
- Added chat deletion from the sidebar
- Restricted the FAQ Admin entry and route to admin users on the frontend

## Limitations and Next Steps

- Backend FAQ mutation routes should enforce admin authorization, not just authentication
- There is no automated test suite yet
- Dark mode is not implemented yet
- PDF export uses the browser print flow rather than generating a downloaded `.pdf` file directly
- Voice input depends on browser support and works best in Chromium-based browsers
- FAQ matching is simple keyword/regex matching; semantic search would improve recall

## Common Issues

| Problem | Likely Fix |
| --- | --- |
| Backend says Groq API key is missing | Check `backend/.env` and restart the backend |
| MongoDB connection fails | Verify `MONGO_URI`, IP allowlist, and cluster status |
| Frontend cannot reach API | Make sure backend is running on port `5000` |
| `401 Not authorized` | Log in again or confirm the token is being sent |
| Voice input does nothing | Try Chrome or Edge and allow microphone access |

## Verification Commands

Frontend build:

```bash
cd frontend
npm run build
```

Backend dev server:

```bash
cd backend
npm run dev
```

## Security Notes

- Do not commit `backend/.env`
- Rotate secrets immediately if they were ever exposed in screenshots, videos, or commits
- Add backend role checks before deploying admin functionality publicly

## License

This repository currently does not include a license file. Add one before public distribution if needed.
