const eventsList = document.querySelector("#eventsList");
const eventSelect = document.querySelector("#eventName");
const feedbackForm = document.querySelector("#feedbackForm");
const feedbackList = document.querySelector("#feedbackList");
const formMessage = document.querySelector("#formMessage");
const refreshFeedback = document.querySelector("#refreshFeedback");
const totalFeedback = document.querySelector("#totalFeedback");
const averageRating = document.querySelector("#averageRating");
const topEvent = document.querySelector("#topEvent");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showMessage(type, messages) {
  if (!formMessage) return;

  const items = Array.isArray(messages) ? messages : [messages];
  formMessage.className = `message ${type}`;
  formMessage.innerHTML = items.map((item) => `<p>${escapeHtml(item)}</p>`).join("");
}

function validateClientFeedback(data) {
  const errors = [];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const rating = Number(data.rating);

  if (!data.event_name) errors.push("Please select an event.");
  if (!data.name) errors.push("Please enter your name.");
  if (!data.email) errors.push("Please enter your email.");
  if (data.email && !emailPattern.test(data.email)) {
    errors.push("Please enter a valid email address.");
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Please choose a rating from 1 to 5.");
  }
  if (!data.comments) errors.push("Please enter your feedback comments.");

  return errors;
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "Request failed.");
    error.details = data.errors || [];
    throw error;
  }

  return data;
}

function renderEvents(events) {
  if (!eventsList) return;

  eventsList.innerHTML = events
    .map(
      (event) => `
        <article class="event-card">
          <div>
            <p class="event-date">${escapeHtml(event.date)}</p>
            <h2>${escapeHtml(event.name)}</h2>
          </div>
          <p>${escapeHtml(event.description)}</p>
          <span>${escapeHtml(event.venue)}</span>
        </article>
      `
    )
    .join("");
}

function populateEventSelect(events) {
  if (!eventSelect) return;

  const options = events
    .map((event) => `<option value="${escapeHtml(event.name)}">${escapeHtml(event.name)}</option>`)
    .join("");
  eventSelect.insertAdjacentHTML("beforeend", options);
}

function renderFeedback(feedback) {
  if (!feedbackList) return;

  if (!feedback.length) {
    feedbackList.innerHTML = '<article class="empty-state">No feedback submitted yet.</article>';
    return;
  }

  feedbackList.innerHTML = feedback
    .map(
      (item) => `
        <article class="feedback-card">
          <div class="feedback-card-header">
            <div>
              <h3>${escapeHtml(item.event_name)}</h3>
              <p>${escapeHtml(item.name)} &middot; ${escapeHtml(item.email)}</p>
            </div>
            <span>${escapeHtml(item.rating)}/5</span>
          </div>
          <p>${escapeHtml(item.comments)}</p>
          <time datetime="${escapeHtml(item.created_at)}">${escapeHtml(item.created_at)}</time>
        </article>
      `
    )
    .join("");
}

function renderStats(feedback) {
  if (!totalFeedback || !averageRating || !topEvent) return;

  totalFeedback.textContent = feedback.length;

  if (!feedback.length) {
    averageRating.textContent = "0/5";
    topEvent.textContent = "No data";
    return;
  }

  const ratingTotal = feedback.reduce((sum, item) => sum + Number(item.rating || 0), 0);
  const eventCounts = feedback.reduce((counts, item) => {
    counts[item.event_name] = (counts[item.event_name] || 0) + 1;
    return counts;
  }, {});
  const mostReviewedEvent = Object.entries(eventCounts).sort((a, b) => b[1] - a[1])[0][0];

  averageRating.textContent = `${(ratingTotal / feedback.length).toFixed(1)}/5`;
  topEvent.textContent = mostReviewedEvent;
}

async function loadEvents() {
  try {
    const data = await fetchJson("/api/events");
    renderEvents(data.events);
    populateEventSelect(data.events);
  } catch (error) {
    if (eventsList) {
      eventsList.innerHTML = '<article class="empty-state">Unable to load events.</article>';
    }
  }
}

async function loadFeedback() {
  if (!feedbackList) return;

  try {
    const data = await fetchJson("/api/feedback");
    renderFeedback(data.feedback);
    renderStats(data.feedback);
  } catch (error) {
    feedbackList.innerHTML = '<article class="empty-state">Unable to load feedback.</article>';
  }
}

async function submitFeedback(event) {
  event.preventDefault();

  const formData = new FormData(feedbackForm);
  const payload = {
    event_name: String(formData.get("event_name") || "").trim(),
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    rating: String(formData.get("rating") || "").trim(),
    comments: String(formData.get("comments") || "").trim(),
  };
  const errors = validateClientFeedback(payload);

  if (errors.length) {
    showMessage("error", errors);
    return;
  }

  try {
    const data = await fetchJson("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    showMessage("success", data.message);
    feedbackForm.reset();
    renderFeedback(data.feedback);
    renderStats(data.feedback);
  } catch (error) {
    showMessage("error", error.details.length ? error.details : error.message);
  }
}

if (eventsList || eventSelect) {
  loadEvents();
}

if (feedbackList) {
  loadFeedback();
}

if (feedbackForm) {
  feedbackForm.addEventListener("submit", submitFeedback);
}

if (refreshFeedback) {
  refreshFeedback.addEventListener("click", loadFeedback);
}
