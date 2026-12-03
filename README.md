# Amy

Amy is a React website with an Express API for signup and login. The API stores accounts in MongoDB and saves only a bcrypt password hash. A signed, HttpOnly cookie keeps a user signed in; workspace pages require that session.

## Set up MongoDB

1. Create a MongoDB database (MongoDB Atlas or a local MongoDB server).
2. For Atlas, create a database user and allow your current IP address in Network Access. Keep the database password private.
3. Copy `.env.example` to a new file named `.env` in this project folder.
4. In `.env`, replace the MongoDB URI placeholders with your connection details. Set `JWT_SECRET` to a long random value. On a Mac, you can generate one in Terminal with `openssl rand -hex 32`.
5. Never commit or share `.env`; it is ignored by Git.

## Install and run

Install dependencies once:

```bash
npm install
```

Open two Terminal tabs in this project folder. In the first tab, start the API:

```bash
npm run server
```

In the second tab, start the website:

```bash
npm run dev
```

Open the localhost address Vite prints. Create an account at `/signup`, then log in at `/login`. The API needs to be running and connected to MongoDB for these forms to work.

## Authentication notes

- Signup saves a name, normalized email, and bcrypt password hash. It never saves the plain password.
- Login compares the entered password with the saved hash.
- A signed cookie keeps the session and workspace routes redirect to login when signed out.
- API endpoints: `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, and `POST /api/auth/logout`.
- This is a learning project. Before deploying a real public service, add account recovery and email verification, review production hosting and cookie settings, and get help checking security.
