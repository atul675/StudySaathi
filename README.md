# StudySaathi — Your Personal Study Companion

StudySaathi is a responsive learning workspace built with React and Vite. It helps learners organise study tasks, explore practical technology and AI roadmaps, practise questions, and focus with a Pomodoro-style timer.

## Features

- Responsive dashboard with study stats
- 26 English role and interview-preparation roadmaps with 104 structured modules across software engineering, cloud/DevOps, cybersecurity, data/AI, product/design, and core IT
- Role outcomes, typical work, math/English/aptitude prerequisites, topic checklists, and practical projects
- Roadmap bookmarks and module progress saved in the browser
- Add, complete, and delete study tasks
- Add subjects and set a daily task goal
- Create a draft study schedule from available time and subjects
- Built-in quiz with answers and explanations, plus optional AI-generated quizzes and flashcards
- Focus timer with 15, 25, and 45 minute presets
- Local browser storage for tasks, subjects, learning progress, and preferences

## Tech stack

- React
- Vite
- CSS
- Lucide icons
- Browser localStorage

## Run locally

1. Install [Node.js](https://nodejs.org/) (LTS version).
2. Download or clone this repository.
3. Open the project folder in VS Code.
4. Open the VS Code terminal and run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL printed in the terminal (usually `http://localhost:5173`).

## Optional AI quiz and flashcards

The learning paths and built-in quiz work without an AI service. To enable AI-generated quizzes and flashcards:

1. Install the backend dependencies:

   ```bash
   cd server
   npm install
   ```

2. Create `server/.env` with your own provider key and the frontend origin:

   ```env
   GROQ_API_KEY=your_key_here
   CLIENT_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

3. Start the API in one terminal:

   ```bash
   npm start
   ```

4. Start the Vite frontend from the repository root in another terminal with `npm run dev`.

Keep provider keys on the server. Do not commit `.env` files or send private notes or personal data to an AI provider. For deployment, set `CLIENT_ORIGINS` to the exact trusted frontend origins.

## Build for production

```bash
npm run build
npm run preview
```

## Important notes

- This starter version stores personal task and subject data in the current browser on the current device. It does not yet include accounts or cloud sync.
- The study plan is a rule-based draft, not an AI-generated recommendation. Review and adjust it to your needs.
- Career-roadmap progress and bookmarks are stored in the current browser on the current device; accounts and cloud sync are not included.
- Roadmaps are structured entry-level blueprints, not guarantees of employment or a substitute for checking current employer, country, and specialization requirements.
- AI-generated quiz and flashcard topics are sent to the configured provider. Review generated content before relying on it.
- Do not enter sensitive personal information.

## Roadmap

- Optional account login and cloud sync
- Editable syllabus topics and exam calendar
- Deeper subject-specific and exam-focused curricula
- Accounts, cloud sync, and cross-device progress
- Accessibility improvements and automated tests

## License

MIT
