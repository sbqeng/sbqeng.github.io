# 🧑‍💻 sbqeng.github.io — Personal Website

Welcome to the repository of my personal portfolio website!  
Built with Flask, this site showcases my projects, skills, and a bit of my personality.  
Whether you're here to explore my work or looking for inspiration, you're in the right place.

---

## 🛠️ Project Overview

This is a Flask-based web application that serves as my personal portfolio.  
It includes sections like About Me, Things I do, Contacts, and Resume.  
The site is designed to be simple, responsive, and easy to navigate.

---

## 📦 Features

- Built with [Flask](https://flask.palletsprojects.com/) — a lightweight WSGI web application framework.
- Responsive design using HTML5, CSS3, and JavaScript.
- Modular structure for easy maintenance and scalability.
- Deployed on GitHub Pages for seamless hosting.

---

## 🚀 Getting Started

Follow these instructions to set up and run the project locally on your machine.

### Prerequisites

Ensure you have the following installed:

- [Python 3.6+](https://www.python.org/downloads/)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/sbqeng/sbqeng.github.io.git
   cd sbqeng.github.io



## Tests

See `CLAUDE.md` for the rules. Quick start:

```bash
npm install
npx playwright install chromium   # once
npm run test:unit                 # Vitest: small script logic (routes, carousel timing)
npm run test:e2e                  # Playwright UI + API tests against a GitHub-Pages-like local server
BASE_URL=https://sbqeng.github.io npm run test:api   # same API checks against the live site
```

Every pull request also gets an automatic code review (`.github/workflows/code-review.yml`).
