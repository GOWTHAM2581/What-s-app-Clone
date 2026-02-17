# WhatsApp Web Clone (Full-Featured)

A fully functional WhatsApp Web clone built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.IO. This version includes premium features like unread message indicators, smart sorting, and real-time read receipts.

## 🚀 Quick Start (Local Run)

To get the app running quickly, follow these commands in two separate terminals:

### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

*Note: Make sure to configure your `.env` files (see [Detailed Setup](#detailed-setup) below) before running.*

---

## ✨ Features

- **Real-time Messaging:** Instant message delivery using Socket.IO.
- **Smart User List:** Users are automatically sorted by their last active time (most recent chat at the top).
- **Unread Message Indicators:** Dynamic green badges showing the count of unread messages.
- **Read Receipts (Blue Ticks):** Real-time status updates—double grey ticks for sent, double blue ticks when read.
- **Instant UI Updates:** Unread counts clear instantly when you open a chat.
- **Chat Management:**
  - **Clear Chat:** Delete individual conversations.
  - **Admin Wipe:** Global "Clear all messages" feature to reset the database history.
- **Rich UI:** WhatsApp-inspired aesthetics, glassmorphism, smooth animations, and responsive design.

## 🛠️ Tech Stack

- **Frontend:** React (Vite), TailwindCSS, Axios, Socket.IO Client.
- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.IO.
- **Database:** MongoDB Atlas.

---

## <a name="detailed-setup"></a>🔧 Detailed Local Setup Instructions

### 1. Prerequisites
Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v14+)
- [npm](https://www.npmjs.com/)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account.

### 2. Configuration

#### Step 1: Clone the Repository
```bash
git clone <your-repo-url>
cd "What's app clone"
```

#### Step 2: Backend .env configuration
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

#### Step 3: Frontend .env configuration
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

---

### 3. Database Setup (MongoDB Atlas)
1.  Create a cluster on MongoDB Atlas.
2.  In **Network Access**, whitelist your IP (or `0.0.0.0/0`).
3.  In **Database Access**, create a user with read/write permissions.
4.  Copy the connection string (e.g., `mongodb+srv://<user>:<pass>@cluster.mongodb.net/whatsapp`) and paste it into `backend/.env`.

---

## 🧪 Testing the Chat
1. Open `http://localhost:5173` and log in as **Alice**.
2. Open the same URL in an **Incognito Window** or another browser and log in as **Bob**.
3. Send a message from Bob to Alice.
4. Watch Bob jump to the top of Alice's list with a green badge.
5. Watch Bob's ticks turn blue the moment Alice clicks his name.

## 📁 Project Structure
```
whatsapp-clone/
├── backend/            # Express server & Socket.IO
│   ├── src/
│   │   ├── controllers/ # Logic for users & messages
│   │   ├── models/      # Mongoose schemas
│   │   ├── routes/      # API endpoints
│   │   └── socket/      # Real-time event handling
├── frontend/           # React dashboard
│   ├── src/
│   │   ├── components/  # Reusable UI parts
│   │   ├── pages/       # Login & Chat screens
│   │   ├── api/         # Axios requests
│   │   └── socket/      # Client-side socket logic
└── README.md           # Documentation
```

## 📝 License
Built for educational purposes. Feel free to use and modify!
