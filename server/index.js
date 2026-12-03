import "dotenv/config";
import bcrypt from "bcryptjs";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "./models/User.js";

const app = express();
const port = Number(process.env.PORT || 5000);
const sessionCookieName = "amy_session";
const sessionDays = 7;
const passwordMaxBytes = 72;

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Set MONGODB_URI and a JWT_SECRET of at least 32 characters in .env.");
  process.exit(1);
}

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Wait a little and try again." },
});

function readSessionToken(request) {
  const cookieHeader = request.headers.cookie || "";
  const sessionCookie = cookieHeader
    .split(";")
    .map(cookie => cookie.trim())
    .find(cookie => cookie.startsWith(`${sessionCookieName}=`));

  return sessionCookie?.slice(sessionCookieName.length + 1);
}

function setSessionCookie(response, userId) {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: `${sessionDays}d` });
  response.cookie(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: sessionDays * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

function clearSessionCookie(response) {
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
}

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function validEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

app.post("/api/auth/signup", authLimiter, async (request, response) => {
  try {
    const { name, email, password } = request.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanName || cleanName.length > 80 || !validEmail(cleanEmail)) {
      return response.status(400).json({ message: "Enter your name and a valid email address." });
    }
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > passwordMaxBytes) {
      return response.status(400).json({ message: "Choose a password with 8 or more characters (up to 72 bytes)." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: cleanName, email: cleanEmail, passwordHash });
    setSessionCookie(response, user._id.toString());
    return response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return response.status(409).json({ message: "An account with that email already exists. Try logging in." });
    }
    console.error("Signup failed:", error.message);
    return response.status(500).json({ message: "We couldn't create your account right now. Please try again." });
  }
});

app.post("/api/auth/login", authLimiter, async (request, response) => {
  try {
    const { email, password } = request.body || {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!validEmail(cleanEmail) || typeof password !== "string" || Buffer.byteLength(password, "utf8") > passwordMaxBytes) {
      return response.status(400).json({ message: "Enter a valid email and password." });
    }

    const user = await User.findOne({ email: cleanEmail }).select("+passwordHash");
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !passwordMatches) {
      return response.status(401).json({ message: "Email or password is incorrect." });
    }

    setSessionCookie(response, user._id.toString());
    return response.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error.message);
    return response.status(500).json({ message: "We couldn't log you in right now. Please try again." });
  }
});

app.get("/api/auth/me", async (request, response) => {
  try {
    const token = readSessionToken(request);
    if (!token) return response.status(401).json({ message: "Not signed in." });

    const session = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(session.sub);
    if (!user) {
      clearSessionCookie(response);
      return response.status(401).json({ message: "Not signed in." });
    }
    return response.json({ user: publicUser(user) });
  } catch {
    clearSessionCookie(response);
    return response.status(401).json({ message: "Not signed in." });
  }
});

app.post("/api/auth/logout", (_request, response) => {
  clearSessionCookie(response);
  response.json({ message: "Logged out." });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => {
  console.log(`Amy API is ready at http://localhost:${port}`);
});
