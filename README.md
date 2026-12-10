# CPIT-405 Lab 6 — Like/Dislike & Comments with Cookies

A simple interactive web page built with HTML, CSS, and vanilla JavaScript demonstrating DOM manipulation, event handling, and browser cookie persistence.

## Features

- **Like / Dislike Voting**:
  - Initialized with `100` Likes (`👍`) and `20` Dislikes (`👎`).
  - Clicking either button increments its counter, highlights the selected button, and prevents voting more than once.
- **Comments Section**:
  - Allows submitting a non-empty comment and displays submitted comments below the form.
  - Prevents submitting multiple comments until reset, displaying clear feedback messages.
- **Cookie Persistence**:
  - Saves vote state (`like` / `dislike`), `likes` count, `dislikes` count, `comments` array (JSON encoded with `encodeURIComponent`), and `hasCommented` flag in `document.cookie` (`path=/; SameSite=Lax; max-age=604800`).
  - Automatically restores saved counts, selected vote, and comments on page load (`DOMContentLoaded`).
- **Clear / Reset**:
  - Deletes all Lab 6 cookies, resets counters back to `100` and `20`, clears all comments, re-enables voting and commenting, and displays a confirmation message.

## Important Note on Cookies (`HTTP/HTTPS` vs `file://`)

Modern browsers generally ignore or restrict `document.cookie` when an HTML file is opened directly from disk using the `file://` protocol. To test cookie persistence locally, serve the folder over HTTP (for example using VS Code **Live Server**, `npx serve`, or `python -m http.server`) or deploy it to **GitHub Pages**.

## Enabling GitHub Pages

1. Push the repository (including the `Lab6` folder) to GitHub.
2. Open your repository on GitHub and go to **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select your branch (e.g., `main`) and root folder (`/ (root)`), then click **Save**.
5. Wait a minute for the deployment to finish, then visit:
   `https://<your-username>.github.io/<your-repo-name>/Lab6/`
