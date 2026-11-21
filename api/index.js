// Vercel serverless entry point: wraps the Express app from /server.
// vercel.json rewrites every /api/* request to this function.
import { createApp } from "../server/src/app.js";

export default createApp();
