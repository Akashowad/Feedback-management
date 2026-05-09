const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");
const { DatabaseSync } = require("node:sqlite");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = path.join(DATA_DIR, "feedback.db");

const events = [
  {
    name: "Tech Innovation Summit",
    date: "2026-06-12",
    venue: "Main Auditorium",
    description: "A showcase of emerging software, cloud, AI, and product ideas.",
  },
  {
    name: "AI Workshop",
    date: "2026-06-20",
    venue: "Lab 2",
    description: "Hands-on sessions for using AI tools in real-world projects.",
  },
  {
    name: "Cloud Computing Meetup",
    date: "2026-07-05",
    venue: "Seminar Hall",
    description: "Beginner-friendly talks about hosting, scaling, and deployment.",
  },
  {
    name: "Blockchain Demo Day",
    date: "2026-07-18",
    venue: "Innovation Studio",
    description: "Live demos and feedback for decentralized application concepts.",
  },
];

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_name TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comments TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const insertFeedback = db.prepare(`
  INSERT INTO feedback (event_name, name, email, rating, comments)
  VALUES (?, ?, ?, ?, ?)
`);

const listFeedback = db.prepare(`
  SELECT id, event_name, name, email, rating, comments, created_at
  FROM feedback
  ORDER BY datetime(created_at) DESC, id DESC
`);

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function sendText(res, status, message) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(message);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });

    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function validateFeedback(payload) {
  const eventName = String(payload.event_name || "").trim();
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim();
  const comments = String(payload.comments || "").trim();
  const rating = Number(payload.rating);
  const errors = [];

  if (!eventName) errors.push("Please select an event.");
  if (!name) errors.push("Please enter your name.");
  if (!email) errors.push("Please enter your email.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Please enter a valid email address.");
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Please choose a rating from 1 to 5.");
  }
  if (!comments) errors.push("Please enter your feedback comments.");

  return {
    isValid: errors.length === 0,
    errors,
    value: { eventName, name, email, rating, comments },
  };
}

async function handleApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, {
      message: "Welcome to the Event Feedback Management backend.",
      status: "ok",
    });
  }

  if (req.method === "GET" && pathname === "/api/events") {
    return sendJson(res, 200, { events });
  }

  if (req.method === "GET" && pathname === "/api/feedback") {
    return sendJson(res, 200, { feedback: listFeedback.all() });
  }

  if (req.method === "POST" && pathname === "/api/feedback") {
    try {
      const rawBody = await readRequestBody(req);
      const payload = rawBody ? JSON.parse(rawBody) : {};
      const result = validateFeedback(payload);

      if (!result.isValid) {
        return sendJson(res, 400, {
          message: "Feedback could not be submitted.",
          errors: result.errors,
        });
      }

      insertFeedback.run(
        result.value.eventName,
        result.value.name,
        result.value.email,
        result.value.rating,
        result.value.comments
      );

      return sendJson(res, 201, {
        message: "Feedback submitted successfully.",
        feedback: listFeedback.all(),
      });
    } catch (error) {
      if (error instanceof SyntaxError) {
        return sendJson(res, 400, {
          message: "Invalid JSON request body.",
          errors: ["Please submit valid feedback data."],
        });
      }

      console.error(error);
      return sendJson(res, 500, {
        message: "An unexpected server error occurred.",
      });
    }
  }

  return sendJson(res, 404, { message: "API route not found." });
}

function serveStatic(res, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, requestedPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    return sendText(res, 403, "Forbidden");
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      return sendText(res, 404, "Page not found");
    }

    const extension = path.extname(filePath).toLowerCase();
    const contentTypes = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
    };

    res.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream",
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);

  if (pathname.startsWith("/api/")) {
    await handleApi(req, res, pathname);
    return;
  }

  serveStatic(res, decodeURIComponent(pathname));
});

server.listen(PORT, () => {
  console.log(`Event Feedback Management System running at http://localhost:${PORT}`);
});
