# PingSpace — Real-Time Chat Application

A beginner-friendly **MERN stack** chat application with live messaging powered by **Socket.IO**. Users can create an account, sign in, join the shared Everyone room, see who is online, and view messages saved in MongoDB.

## Features

- User registration and login using JSON Web Tokens (JWT).
- Password hashing with bcryptjs (plain-text passwords are not stored).
- Shared real-time chat room using Socket.IO.
- Messages saved in MongoDB and loaded when a user opens the chat.
- Online/offline member indicators.
- Responsive React interface.
- Basic request limits on authentication endpoints and input-length validation.

> This practical project contains one shared room named **Everyone**. It is not a private one-to-one messaging application.

## Technology used

| Technology | Purpose in this project |
|---|---|
| MongoDB | Stores registered users and chat messages |
| Express.js | Creates the backend REST API |
| React | Builds the frontend user interface |
| Node.js | Runs the backend JavaScript server |
| Mongoose | Defines models and communicates with MongoDB |
| Socket.IO | Sends and receives messages instantly |
| JWT + bcryptjs | Session authentication and password hashing |

## Project structure

```text
mern-realtime-chat/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthScreen.jsx
│   │   │   └── ChatScreen.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── models/Message.js
│   │   ├── models/User.js
│   │   ├── routes/auth.routes.js
│   │   ├── routes/chat.routes.js
│   │   ├── sockets/chat.socket.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js **20.19+** or **22.12+**.
- npm (comes with Node.js).
- MongoDB running locally, or a MongoDB Atlas connection string.

## Setup and run

### 1. Extract the project and open its folder

Open a terminal in the `mern-realtime-chat` folder.

### 2. Install dependencies

```bash
npm install
```

### 3. Create the backend environment file

Copy `server/.env.example` to `server/.env`.

On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

On Windows Command Prompt:

```cmd
copy server\.env.example server\.env
```

Open `server/.env` and set a private random value for `JWT_SECRET`. Keep this file private and do not upload it to GitHub.

Example local MongoDB settings:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/pingspace_chat
JWT_SECRET=use_a_long_random_secret_value_here
```

If you use MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Make sure your database user and network access are configured in Atlas.

### 4. Start MongoDB

Make sure your local MongoDB service is running. Skip this step if you are using a working MongoDB Atlas database.

### 5. Start frontend and backend together

From the main project folder, run:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser. The backend API and Socket.IO server run at **http://localhost:5000**.

To stop both development servers, press `Ctrl + C` in the terminal.

## How to test the real-time feature

1. Open the app in two different browser windows (or one normal window and one private window).
2. Register two different accounts using different email addresses.
3. Sign in to both windows and open the **Everyone** room.
4. Send a message from one window. It should appear in the other window without refreshing the page.
5. Close one window and check that its online indicator updates in the other window.
6. Refresh the page. Previously saved messages should still appear because they are stored in MongoDB.

## Main API endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Create a user account | No |
| POST | `/api/auth/login` | Sign in | No |
| GET | `/api/auth/me` | Get the signed-in user | Yes |
| GET | `/api/messages?limit=60` | Get recent chat messages | Yes |
| GET | `/api/users` | Get the member list | Yes |
| GET | `/api/health` | Check whether the API is running | No |

## How Socket.IO works here

1. After login, React connects to the backend Socket.IO server and sends the JWT token during the connection handshake.
2. The backend checks the token and identifies the connected user.
3. When the user sends a message, React emits the `chat:send` event.
4. The backend validates the text, saves it in MongoDB, and broadcasts it using `chat:new`.
5. Every connected client in the Everyone room receives the new message and updates its screen.
6. The backend sends `presence:update` when users connect or disconnect.

## Common problems

- **Cannot reach the server:** Check that `npm run dev` is running and that port 5000 is available.
- **MongoDB connection error:** Start your local MongoDB service or verify the Atlas URI in `server/.env`.
- **JWT_SECRET error:** Add a random secret of at least 24 characters in `server/.env`.
- **Socket remains connecting:** Confirm that the backend started successfully and that `CLIENT_URL` is `http://localhost:5173`.
- **Port already in use:** Close the other application using port 5000 or change `PORT` in `server/.env` (and update the frontend socket/API URLs if you change the port).

## Practical explanation (easy version)

- **Frontend:** React displays the login page, member list, messages, and message input box.
- **Backend:** Node.js and Express handle registration, login, and requests for messages and users.
- **Database:** MongoDB stores user details and chat messages. Passwords are stored as hashes.
- **Real-time communication:** Socket.IO sends a new message to connected users immediately, without refreshing the page.
