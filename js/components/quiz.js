const quiz = {
  containerId: "quiz-section",

  // State
  selectedRoleId: "",
  activeQuiz: [],
  currentQuestionIndex: 0,
  selectedOptionIndex: null,
  isAnswerSubmitted: false,
  correctAnswersCount: 0,
  isQuizRunning: false,
  isQuizFinished: false,
  timerSeconds: 30,
  timerInterval: null,

  init() {
    this.selectedRoleId = window.mockData.jobRoles[0]?.id || "";
    this.render();
  },

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.isQuizFinished) {
      this.renderResults(container);
    } else if (this.isQuizRunning) {
      this.renderQuestion(container);
    } else {
      this.renderSetup(container);
    }
  },

  renderSetup(container) {
    const rolesOptions = window.mockData.jobRoles.map(role => `
      <option value="${role.id}" ${this.selectedRoleId === role.id ? 'selected' : ''}>${role.title}</option>
    `).join("");

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Subject Matter Quizzes</h1>
          <p>Test your knowledge in specialized domains and unlock achievement badges</p>
        </div>
      </div>

      <div class="setup-container glass-card" style="text-align:center; padding:3rem 2rem;">
        <span style="font-size:4rem; margin-bottom:1rem; display:block;">📝</span>
        <h2 style="font-family:var(--font-heading); font-size:1.5rem; font-weight:700; margin-bottom:0.5rem;">Ready to test your skills?</h2>
        <p style="color:var(--text-secondary); max-width:450px; margin:0 auto 2rem auto; font-size:0.95rem;">
          Select your target role below. Each quiz consists of 5 multiple-choice questions. You have 30 seconds per question.
        </p>

        <div class="form-group" style="max-width:350px; margin:0 auto 2rem auto; text-align:left;">
          <label for="quiz-role-select">Select Quiz Subject</label>
          <select id="quiz-role-select" class="form-control">
            ${rolesOptions}
          </select>
        </div>

        <button id="btn-start-quiz" class="btn btn-primary" style="padding:1rem 2.5rem; font-size:1.1rem; width:100%; max-width:350px;">
          Start Quiz Challenge
        </button>
      </div>
    `;

    document.getElementById("quiz-role-select").addEventListener("change", (e) => {
      this.selectedRoleId = e.target.value;
    });

    document.getElementById("btn-start-quiz").addEventListener("click", () => {
      this.startQuiz();
    });
  },

  startQuiz() {
    const roleData = window.mockData.jobRoles.find(r => r.id === this.selectedRoleId);
    if (!roleData || !roleData.quiz || roleData.quiz.length === 0) {
      alert("No quiz questions loaded for this role yet.");
      return;
    }

    this.activeQuiz = roleData.quiz;
    this.currentQuestionIndex = 0;
    this.selectedOptionIndex = null;
    this.isAnswerSubmitted = false;
    this.correctAnswersCount = 0;
    this.isQuizRunning = true;
    this.isQuizFinished = false;

    this.startTimer();
    this.render();
  },

  startTimer() {
    clearInterval(this.timerInterval);
    this.timerSeconds = 30;
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      const timerDisplay = document.getElementById("quiz-timer-display");
      if (timerDisplay) {
        timerDisplay.textContent = `00:${this.timerSeconds < 10 ? '0' + this.timerSeconds : this.timerSeconds}`;
        if (this.timerSeconds <= 5) {
          timerDisplay.style.color = "var(--color-danger)";
        }
      }

      if (this.timerSeconds <= 0) {
        clearInterval(this.timerInterval);
        this.submitAnswer(true); // Forced timeout submit
      }
    }, 1000);
  },

  renderQuestion(container) {
    const q = this.activeQuiz[this.currentQuestionIndex];
    const roleData = window.mockData.jobRoles.find(r => r.id === this.selectedRoleId);

    const optionsHtml = q.options.map((opt, idx) => {
      let cssClass = "quiz-option-btn";
      if (this.isAnswerSubmitted) {
        if (idx === q.answer) {
          cssClass += " correct";
        } else if (idx === this.selectedOptionIndex) {
          cssClass += " incorrect";
        }
      } else if (idx === this.selectedOptionIndex) {
        cssClass += " selected";
      }

      return `
        <button class="${cssClass}" data-option-idx="${idx}" ${this.isAnswerSubmitted ? 'disabled' : ''}>
          ${opt}
        </button>
      `;
    }).join("");

    const feedbackHtml = this.isAnswerSubmitted ? `
      <div class="quiz-feedback-box ${this.selectedOptionIndex === q.answer ? 'correct' : 'incorrect'}">
        <div class="quiz-feedback-title">
          ${this.selectedOptionIndex === q.answer ? '<span>✓</span> Correct Answer!' : '<span>✗</span> Incorrect Answer'}
        </div>
        <div style="font-size:0.9rem; margin-top:0.25rem;">${q.explanation}</div>
      </div>
    ` : "";

    const controlBtnHtml = !this.isAnswerSubmitted 
      ? `<button id="btn-submit-answer" class="btn btn-primary" style="width:100%;" ${this.selectedOptionIndex === null ? 'disabled' : ''}>Submit Answer</button>`
      : `<button id="btn-next-question" class="btn btn-primary" style="width:100%;">${this.currentQuestionIndex === this.activeQuiz.length - 1 ? 'Finish Quiz' : 'Next Question'}</button>`;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Subject Quiz: ${roleData?.title}</h1>
          <p>Assess your structural knowledge</p>
        </div>
      </div>

      <div class="glass-card" style="max-width:700px; margin: 0 auto; display:flex; flex-direction:column; gap:1.25rem;">
        <div class="quiz-progress-header">
          <span>Question ${this.currentQuestionIndex + 1} of ${this.activeQuiz.length}</span>
          <span id="quiz-timer-display" class="quiz-timer">00:${this.timerSeconds < 10 ? '0' + this.timerSeconds : this.timerSeconds}</span>
        </div>

        <h3 style="font-family:var(--font-heading); font-size:1.2rem; font-weight:600; line-height:1.4;">
          ${q.question}
        </h3>

        <div class="quiz-options-list">
          ${optionsHtml}
        </div>

        ${feedbackHtml}

        <div style="margin-top:1rem;">
          ${controlBtnHtml}
        </div>
      </div>
    `;

    this.bindQuestionEvents();
  },

  bindQuestionEvents() {
    const optionBtns = document.querySelectorAll(".quiz-option-btn");
    const submitBtn = document.getElementById("btn-submit-answer");
    const nextBtn = document.getElementById("btn-next-question");

    optionBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (this.isAnswerSubmitted) return;
        this.selectedOptionIndex = parseInt(btn.getAttribute("data-option-idx"));
        this.render();
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        this.submitAnswer(false);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        this.nextQuestion();
      });
    }
  },

  submitAnswer(isTimeout) {
    clearInterval(this.timerInterval);
    this.isAnswerSubmitted = true;

    if (isTimeout && this.selectedOptionIndex === null) {
      this.selectedOptionIndex = -1; // No option chosen
    }

    const currentQ = this.activeQuiz[this.currentQuestionIndex];
    if (this.selectedOptionIndex === currentQ.answer) {
      this.correctAnswersCount++;
    }

    this.render();
  },

  nextQuestion() {
    this.currentQuestionIndex++;
    
    if (this.currentQuestionIndex >= this.activeQuiz.length) {
      this.isQuizRunning = false;
      this.isQuizFinished = true;
    } else {
      this.selectedOptionIndex = null;
      this.isAnswerSubmitted = false;
      this.startTimer();
    }
    
    this.render();
  },

  renderResults(container) {
    const roleData = window.mockData.jobRoles.find(r => r.id === this.selectedRoleId);
    const scorePct = Math.round((this.correctAnswersCount / this.activeQuiz.length) * 100);

    let emoji = "🏆";
    let message = "Outstanding score! You have master-level domain competency.";
    if (scorePct >= 80) {
      emoji = "🌟";
      message = "Great job! You demonstrate robust skill levels for this role.";
    } else if (scorePct >= 60) {
      emoji = "👍";
      message = "Solid score. A little more revision will make your profile highly competitive.";
    } else {
      emoji = "📚";
      message = "Good attempt. Spend some more time studying core topics and retry.";
    }

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Quiz Results</h1>
          <p>Score details and records</p>
        </div>
      </div>

      <div class="setup-container glass-card" style="text-align:center; padding:3rem 2rem;">
        <span style="font-size:4rem; margin-bottom:1rem; display:block;">${emoji}</span>
        <h2 style="font-family:var(--font-heading); font-size:1.8rem; font-weight:700; margin-bottom:0.5rem;">
          You scored ${this.correctAnswersCount} / ${this.activeQuiz.length}
        </h2>
        <div style="font-size:2.5rem; font-family:var(--font-heading); font-weight:800; color:var(--color-primary); margin-bottom:1rem;">
          ${scorePct}% Correct
        </div>
        <p style="color:var(--text-secondary); max-width:400px; margin:0 auto 2.5rem auto; font-size:0.95rem; line-height:1.5;">
          ${message}
        </p>

        <button id="btn-save-quiz" class="btn btn-primary" style="padding:1rem 2rem; width:100%; max-width:350px;">
          ✓ Log score and exit
        </button>
      </div>
    `;

    document.getElementById("btn-save-quiz").addEventListener("click", () => {
      // Save quiz score
      window.db.saveQuizScore({
        roleId: this.selectedRoleId,
        roleTitle: roleData?.title,
        correctCount: this.correctAnswersCount,
        totalCount: this.activeQuiz.length,
        percentage: scorePct
      });

      this.isQuizFinished = false;
      this.isQuizRunning = false;
      this.render();

      // Go back to dashboard
      const dashboardLink = document.querySelector("[data-target=dashboard-section]");
      if (dashboardLink) dashboardLink.click();
    });
  }
};

// Expose globally
window.quiz = quiz;
