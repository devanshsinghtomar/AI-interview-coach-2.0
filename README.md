# AI Interview Coach & Career Planner

An interactive, premium client-side Single Page Application (SPA) designed to help candidates prepare for job interviews through mock sessions, ATS resume scanning, topic-specific quizzes, and progress analytics.

## 🚀 Key Features

*   **Mock Interview Panel (Voice & Chat)**:
    *   Simulated AI interviewer for **Software Engineer, Product Manager, Data Analyst, and UI/UX Designer** roles.
    *   Choose between **Technical, Behavioral, and System Design** formats.
    *   **Text-to-Speech (TTS)** reads interviewer questions out loud.
    *   **Speech-to-Text (STT)** dictates responses via the browser's microphone.
    *   Generates a full scorecard covering communication, technical depth, and actionable career advice.
*   **ATS Resume Analyzer**:
    *   Drag and drop or upload **PDF, Word (DOCX), and Text (TXT)** resumes directly.
    *   **Real-time Scan Checklist**: Scans CV content in real time for section presence, length, emails, phones, and action verbs.
    *   Visual SVG gauge charts measuring keyword alignment, formatting constraints, and accomplishments.
*   **Domain Skill Quizzes**:
    *   30-second timed multiple-choice questionnaires per role.
    *   Instant correct/incorrect answer verification with educational feedback.
*   **Performance Tracker**:
    *   Sortable chronological activity database.
    *   Glowing, responsive **SVG progression chart** mapping scores over time.
    *   Lock/unlock mechanism for career achievements (e.g. *ATS Master*, *AI Advanced*).
*   **Gemini Live API Mode**:
    *   Save a Gemini API Key under settings to unlock custom follow-up questions powered directly by live Google Generative AI models.

## 🛠️ Tech Stack

*   **Core**: HTML5, Vanilla JavaScript (ES6+ Modules)
*   **Styling**: Vanilla CSS3 (HSL Variables, glassmorphism, responsive grids, micro-interactions)
*   **Libraries (CDN Loaded)**:
    *   `PDF.js` for reading PDFs locally.
    *   `Mammoth.js` for reading DOCX Word files.
*   **Server**: Vite (for development hosting)

## 💻 Local Setup

1.  **Clone the Repository**:
    ```bash
    git clone <your-repo-url>
    cd ai-interview-coach
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🔒 Security Note
When entering a Gemini API Key, it is saved securely in your browser's local sandbox storage (`localStorage`). No keys are sent to external servers other than directly to the Google Generative Language API.
