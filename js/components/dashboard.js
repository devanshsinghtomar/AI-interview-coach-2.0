const dashboard = {
  containerId: "dashboard-section",

  init() {
    this.render();
  },

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const profile = window.db.getProfile();
    const stats = window.db.getStats();
    const apiKey = window.db.getApiKey();

    // Calculate overall preparation score
    const totalScoreCount = (stats.avgInterviewScore > 0 ? 1 : 0) + (stats.avgResumeScore > 0 ? 1 : 0) + (stats.avgQuizScore > 0 ? 1 : 0);
    const overallPrep = totalScoreCount > 0 
      ? Math.round(((stats.avgInterviewScore || 0) + (stats.avgResumeScore || 0) + (stats.avgQuizScore || 0)) / totalScoreCount)
      : 0;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Welcome, ${profile.name}</h1>
          <p>${profile.title} | Prep Level: ${overallPrep}% Ready</p>
        </div>
        <div>
          <button id="btn-toggle-settings" class="btn btn-secondary">
            ⚙ Settings
          </button>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="glass-card stat-card">
          <div class="stat-header">
            <span class="stat-title">Prep Readiness</span>
            <span class="stat-icon">🔥</span>
          </div>
          <div class="stat-value">${overallPrep}%</div>
          <div class="stat-desc">Combined average score</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-header">
            <span class="stat-title">Mock Interviews</span>
            <span class="stat-icon">💬</span>
          </div>
          <div class="stat-value">${stats.interviewsCount}</div>
          <div class="stat-desc">Avg Score: ${stats.avgInterviewScore}%</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-header">
            <span class="stat-title">Resume Score</span>
            <span class="stat-icon">📄</span>
          </div>
          <div class="stat-value">${stats.avgResumeScore > 0 ? stats.avgResumeScore + '%' : 'N/A'}</div>
          <div class="stat-desc">ATS compatibility index</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-header">
            <span class="stat-title">Quizzes Done</span>
            <span class="stat-icon">📝</span>
          </div>
          <div class="stat-value">${stats.quizzesCount}</div>
          <div class="stat-desc">Avg Accuracy: ${stats.avgQuizScore}%</div>
        </div>
      </div>

      <div class="dashboard-layout">
        <!-- Main Panel: Guide and Recommendations -->
        <div class="dashboard-panel">
          <div class="glass-card">
            <h2 class="panel-title">💡 Recommended Next Steps</h2>
            <div id="dashboard-recommendations" style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
              ${this.generateRecommendations(stats, profile)}
            </div>
          </div>

          <div class="glass-card">
            <h2 class="panel-title">🚀 Getting Started</h2>
            <p style="margin-top: 0.5rem; color: var(--text-secondary);">
              This Coach module helps you prepare for interviews end-to-end. Use the sidebar to:
            </p>
            <ul style="margin-left: 1.5rem; margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; color: var(--text-secondary);">
              <li><strong>Mock Interview</strong>: Interactive audio/text session simulated using local heuristics or powered by your real Gemini API key.</li>
              <li><strong>Resume Analyzer</strong>: Paste your CV details to check alignment against job role target keywords and get specific improvements.</li>
              <li><strong>Skill Quiz</strong>: Multiple choice challenges to test your job role knowledge.</li>
              <li><strong>Performance Tracker</strong>: Review SVG progress charts showing your prep metrics improving over time.</li>
            </ul>
          </div>
        </div>

        <!-- Sidebar Panel: Settings (Init Closed, toggled by button) -->
        <div id="dashboard-settings-panel" class="dashboard-panel" style="display: none;">
          <div class="glass-card">
            <h2 class="panel-title">⚙ Profile & API Configuration</h2>
            <form id="profile-settings-form" style="margin-top: 1rem; display: flex; flex-direction: column; gap: 1rem;">
              <div class="form-group">
                <label for="input-profile-name">Candidate Name</label>
                <input type="text" id="input-profile-name" class="form-control" value="${profile.name}" required />
              </div>
              <div class="form-group">
                <label for="input-profile-title">Professional Headline</label>
                <input type="text" id="input-profile-title" class="form-control" value="${profile.title}" required />
              </div>

              <div class="form-group" style="position: relative;">
                <label for="input-gemini-key">Gemini API Key</label>
                <div style="display: flex; gap: 0.5rem;">
                  <input type="password" id="input-gemini-key" class="form-control" style="flex: 1;" placeholder="AI simulation active..." value="${apiKey}" />
                  <button type="button" id="btn-toggle-key-visibility" class="btn btn-secondary" style="padding: 0.5rem;">👁</button>
                </div>
                <div class="api-key-hint" style="margin-top: 0.5rem;">
                  Provide a Gemini key to activate direct model conversations. If empty, the app runs on high-fidelity simulation engines. Get a key at the <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer">Google AI Studio</a>.
                </div>
              </div>

              <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                <button type="submit" class="btn btn-primary" style="flex: 1;">Save Changes</button>
                <button type="button" id="btn-reset-data" class="btn btn-secondary" style="border-color: var(--color-danger); color: var(--color-danger);">Reset App</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  },

  generateRecommendations(stats, profile) {
    let recs = [];

    // Case 1: No API Key yet
    if (!window.db.getApiKey()) {
      recs.push(`
        <div style="display: flex; gap: 1rem; align-items: start; padding: 1rem; background: hsla(38, 95%, 55%, 0.1); border-left: 4px solid var(--color-warning); border-radius: var(--radius-sm);">
          <span style="font-size: 1.5rem;">🔑</span>
          <div>
            <h4 style="font-weight: 600;">Upgrade to Real AI Responses</h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">Enter a Gemini API Key in Settings to toggle from simulated questions to interactive custom follow-up questions.</p>
          </div>
        </div>
      `);
    }

    // Case 2: Resume not analyzed
    if (stats.resumesCount === 0) {
      recs.push(`
        <div style="display: flex; gap: 1rem; align-items: start; padding: 1rem; background: var(--color-primary-glow); border-left: 4px solid var(--color-primary); border-radius: var(--radius-sm);">
          <span style="font-size: 1.5rem;">📄</span>
          <div>
            <h4 style="font-weight: 600;">Analyze your Resume</h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">We have no resume records for you yet. Head to the Resume Analyzer to test your formatting and target keywords.</p>
            <button onclick="document.querySelector('[data-target=resume-section]').click()" class="btn btn-primary" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; margin-top: 0.5rem;">Go to Analyzer</button>
          </div>
        </div>
      `);
    }

    // Case 3: Quiz not taken
    if (stats.quizzesCount === 0) {
      recs.push(`
        <div style="display: flex; gap: 1rem; align-items: start; padding: 1rem; background: var(--color-secondary-glow); border-left: 4px solid var(--color-secondary); border-radius: var(--radius-sm);">
          <span style="font-size: 1.5rem;">📝</span>
          <div>
            <h4 style="font-weight: 600;">Test your Core Skills</h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">Verify your subject knowledge! Select a job role and take a quick multiple-choice skill quiz.</p>
            <button onclick="document.querySelector('[data-target=quiz-section]').click()" class="btn btn-accent" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; margin-top: 0.5rem; color: var(--bg-dark);">Take a Quiz</button>
          </div>
        </div>
      `);
    }

    // Case 4: General nudge for mock interviews
    if (stats.interviewsCount === 0) {
      recs.push(`
        <div style="display: flex; gap: 1rem; align-items: start; padding: 1rem; background: var(--color-success-glow); border-left: 4px solid var(--color-success); border-radius: var(--radius-sm);">
          <span style="font-size: 1.5rem;">💬</span>
          <div>
            <h4 style="font-weight: 600;">Practice a Mock Interview</h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">Start your first interactive interview session (Technical, Behavioral, or System Design) to get structured feedback.</p>
            <button onclick="document.querySelector('[data-target=interview-section]').click()" class="btn btn-primary" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; margin-top: 0.5rem;">Start Session</button>
          </div>
        </div>
      `);
    }

    if (recs.length === 0) {
      recs.push(`
        <div style="display: flex; gap: 1rem; align-items: start; padding: 1rem; background: var(--color-success-glow); border-left: 4px solid var(--color-success); border-radius: var(--radius-sm);">
          <span style="font-size: 1.5rem;">🏆</span>
          <div>
            <h4 style="font-weight: 600;">All Modules Started!</h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">Amazing job! Keep practice sessions going. Take another interview or refine your resume further to max out your scores.</p>
          </div>
        </div>
      `);
    }

    return recs.join("");
  },

  bindEvents() {
    const toggleSettingsBtn = document.getElementById("btn-toggle-settings");
    const settingsPanel = document.getElementById("dashboard-settings-panel");
    const settingsForm = document.getElementById("profile-settings-form");
    const toggleKeyBtn = document.getElementById("btn-toggle-key-visibility");
    const keyInput = document.getElementById("input-gemini-key");
    const resetBtn = document.getElementById("btn-reset-data");

    if (toggleSettingsBtn && settingsPanel) {
      toggleSettingsBtn.addEventListener("click", () => {
        const isHidden = settingsPanel.style.display === "none";
        settingsPanel.style.display = isHidden ? "flex" : "none";
        toggleSettingsBtn.classList.toggle("btn-primary", isHidden);
        toggleSettingsBtn.classList.toggle("btn-secondary", !isHidden);
      });
    }

    if (toggleKeyBtn && keyInput) {
      toggleKeyBtn.addEventListener("click", () => {
        const isPassword = keyInput.type === "password";
        keyInput.type = isPassword ? "text" : "password";
        toggleKeyBtn.textContent = isPassword ? "🙈" : "👁";
      });
    }

    if (settingsForm) {
      settingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameVal = document.getElementById("input-profile-name").value;
        const titleVal = document.getElementById("input-profile-title").value;
        const keyVal = keyInput.value;

        window.db.saveProfile({
          name: nameVal,
          title: titleVal,
          bio: window.db.getProfile().bio
        });

        window.db.setApiKey(keyVal);

        alert("Profile and API configuration successfully saved!");
        this.render(); // Re-render to update names/scores
        
        // Update profile details on the sidebar
        const sidebarName = document.querySelector(".profile-name");
        const sidebarTitle = document.querySelector(".profile-title");
        if (sidebarName) sidebarName.textContent = nameVal;
        if (sidebarTitle) sidebarTitle.textContent = titleVal;
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Are you sure you want to delete all performance statistics, historical records, and API configurations? This action is permanent!")) {
          window.db.resetAll();
          alert("All data cleared. Reloading application...");
          window.location.reload();
        }
      });
    }
  }
};

// Expose globally
window.dashboard = dashboard;
