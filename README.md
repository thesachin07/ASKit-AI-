# ASKit AI 

An AI search assistant where an LLM agent decides when to search the web and uses the results to answer your questions.

**Live demo:** https://perplexity-cvak.vercel.app

> This is a learning project and is not affiliated with Perplexity AI.
> The backend is hosted on Render, so the first request may be slow if the server is asleep.

## Features

- **Agentic web search:** a LangGraph ReAct agent calls Tavily when a question needs recent information
- **Model fallback:** Gemini is the primary model; Mistral takes over when Gemini hits its quota
- **Rate limit handling:** Mistral requests are queued and retried with exponential backoff
- **Chat history:** conversations are saved per user, with AI-generated titles
- **Authentication:** register, email verification and JWT login stored in an HTTP-only cookie
- **Markdown answers** with GitHub-flavoured Markdown support

## Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, Zustand, React Router, Axios |
| Backend | Node.js, Express 5, Socket.IO |
| Database | MongoDB with Mongoose |
| AI | LangChain, LangGraph, Gemini, Mistral, Tavily |
| Email | Nodemailer with Gmail OAuth2 |
| Hosting | Vercel (frontend), Render (backend) |

## How It Works

1. The user sends a message from the React app.
2. The backend saves it and loads the chat history.
3. The agent answers directly or searches the web with Tavily first.
4. The reply is saved and returned to the browser.

## Project Structure

```
Backend/src
  config/        database connection
  controllers/   auth and chat logic
  middleware/    JWT auth check
  models/        user, chat and message schemas
  routes/        API routes
  services/      AI agent, web search and email
  sockets/       Socket.IO server
  validators/    request validation

Frontend/src
  app/           app entry and routes
  features/auth  login, register and protected routes
  features/chat  dashboard, chat state and API calls
```

## Getting Started

### Prerequisites

- Node.js 20.19 or later
- A MongoDB database
- API keys for Gemini, Mistral and Tavily
- Google OAuth2 credentials for sending verification emails

### 1. Clone

```bash
git clone https://github.com/thesachin07/Perplexity.git
cd Perplexity
```

### 2. Backend

```bash
cd Backend
npm install
```

Create `Backend/.env`:

```env
PORT=3000
MONGO_URI=your-mongodb-uri
JWT_SECRET=a-long-random-string

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000

GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-2.5-flash
MISTRAL_API_KEY=your-mistral-key
TAVILY_API_KEY=your-tavily-key

GOOGLE_USER=your-email@gmail.com
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
```

```bash
npm run dev
```

### 3. Frontend

In a second terminal:

```bash
cd Frontend
npm install
```

Create `Frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

```bash
npm run dev
```

Open http://localhost:5173.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| GET | `/api/auth/verify-email` | Verify email |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/get-me` | Get the current user |
| POST | `/api/chats/message` | Send a message |
| GET | `/api/chats` | List chats |
| GET | `/api/chats/:chatId/messages` | Get messages in a chat |
| DELETE | `/api/chats/delete/:chatId` | Delete a chat |

## Deployment

- **Render:** set the root directory to `Backend` and the start command to `npm start`. Set `FRONTEND_URL` to the Vercel production URL without a trailing slash, and `BACKEND_URL` to the Render URL.
- **Vercel:** set the root directory to `Frontend` and set `VITE_API_URL` to the Render URL. Redeploy after changing it.

## Author

[@thesachin07](https://github.com/thesachin07)
