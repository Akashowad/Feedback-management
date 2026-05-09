# Full Stack Event Feedback Management System

This project completes the Sysslan IT Solutions Full Stack Development task list. It includes frontend pages, backend API routes, SQLite database storage, frontend-backend integration, validation, and a final feedback workflow.

## Run the Project

```bash
npm start
```

Open the app at:

```text
http://localhost:3000
```

The SQLite database is created automatically at `data/feedback.db` when the server starts.

You can also run the server directly:

```bash
node server.js
```

## Check Syntax

```bash
npm run check
```

## Pages

- Home: website title and short description for event feedback collection.
- Events: sample events listed from the backend API.
- Feedback: submission form and saved feedback list.
- Reviews: submitted feedback list with total feedback, average rating, and most reviewed event.

## API Routes

- `GET /api/health` returns a backend welcome message.
- `GET /api/events` returns sample events.
- `POST /api/feedback` validates and stores feedback.
- `GET /api/feedback` returns saved feedback newest-first.

## Folder Structure

```text
feedback management/
  server.js
  package.json
  README.md
  data/
    feedback.db
  public/
    index.html
    events.html
    feedback.html
    reviews.html
    app.js
    styles.css
```

## Features

- Responsive frontend pages for Home, Events, Feedback, and Reviews.
- Backend API for events, health check, feedback submission, and feedback retrieval.
- SQLite database persistence for submitted feedback.
- Client-side and server-side validation.
- Success and error messages after form submission.
- Review dashboard with total feedback, average rating, and most reviewed event.

## Demo Video Script

1. Open the Home page and introduce the project title and purpose.
2. Open the Events page and show the sample events.
3. Open the Feedback page and submit an empty form to show validation.
4. Submit valid feedback for an event and show the success message.
5. Open the Reviews page and show the saved feedback and summary statistics.
6. Refresh the page to show that feedback remains saved in SQLite.

## Task Checklist

### Level 1: Frontend Pages

- Created a homepage with the project title and short description.
- Added navigation links for Home, Events, and Feedback.
- Created an Events page listing sample events.
- Created a Feedback page with a feedback submission form.
- Added a Reviews page for submitted feedback.

### Level 2: Backend Setup

- Set up a Node.js backend server.
- Added a welcome/status route at `/api/health`.
- Added a route to receive feedback form data.
- Added backend support to display submitted feedback through `/api/feedback` and the Reviews page.

### Level 3: Database Basics

- Set up a SQLite database.
- Created a `feedback` table for feedback details.
- Saved feedback form data into the database.
- Retrieved and displayed all feedback in list format.

### Level 4: Frontend & Backend Connection

- Connected the feedback form to the backend API.
- Showed success messages after feedback submission.
- Fetched feedback data from the backend and displayed it on the frontend.
- Implemented basic validation for required fields, email, and rating.
- Added summary statistics based on retrieved feedback.

### Level 5: Final Touch & Review

- Improved styling for readability and responsive layout.
- Verified navigation links are available across all pages.
- Preserved feedback in SQLite after refresh or restart.
- Supported the complete workflow from event browsing to feedback display.
- Added project metadata and scripts through `package.json`.
