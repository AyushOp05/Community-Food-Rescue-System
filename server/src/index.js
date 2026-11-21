import { createApp } from "./app.js";

const PORT = Number(process.env.PORT) || 5000;
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(`\n  Community Food Rescue API running at http://localhost:${PORT}/api`);
  console.log(`  Health check:  http://localhost:${PORT}/api/health\n`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\n  Port ${PORT} is already in use. Stop the other process or set PORT=<number>.\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
