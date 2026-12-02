# CaseFlow Legal Tracker (Vaultix Trial Task)

A lightweight web application built with **HTML5, CSS3, and Vanilla JavaScript** to track legal matters, client details, priorities, deadlines, and task statuses.

## Setup Instructions
1. Clone or download the repository folder (`vaultix-case-tracker`).
2. Ensure `index.html`, `style.css`, `script.js`, and `README.md` are in the same folder.
3. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox) or run via a local/live server. No build step or external dependencies required.

## Features Implemented
- **Add & Edit Legal Tasks:** Auto-generates a Case ID (`VLX-xxx`) and captures client name, client email, matter type, priority (`High`, `Medium`, `Low`), due date, and task description, with full edit and delete support.
- **Form Validation:** Validates required fields, minimum character lengths, and email format with clear error messages.
- **Live Summary Stats & Overdue Alerts:** Shows total, active/pending, and completed matter counts, plus an `Overdue` badge when a non-completed task passes its due date.
- **Search, Filter & Sort:** Search by Case ID, client name, task title, or matter type; filter by status or priority; and sort by newest, nearest due date, or priority.
- **CSV Export & Local Storage:** Exports tasks to `vaultix-legal-tasks.csv` and persists data automatically in browser `localStorage` with HTML escaping for basic XSS safety.

## Limitations
- Data is stored locally in the browser (`localStorage`), so records do not sync across devices or browsers and can be cleared with browser data.
- No backend database, multi-user login/authentication, or automated email/calendar reminders in this prototype.

## Tools & References Disclosure
- Built using standard HTML5, CSS3, and ES6+ JavaScript.
- AI assistance was used for UI styling, feature structuring, code drafting, and debugging.