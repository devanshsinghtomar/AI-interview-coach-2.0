const interview = {
  containerId: "interview-section",
  
  // State
  selectedRole: "",
  selectedType: "technical",
  isVoiceEnabled: false,
  isInterviewRunning: false,
  history: [],
  currentQuestionIndex: 0,
  isThinking: false,
  isRecording: false,
  recognition: null,
  speechSynthesisUtterance: null,

  init() {
    this.selectedRole = window.mockData.jobRoles[0]?.id || "";
    this.setupSpeechRecognition();
    this.render();
  },

  setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = "en-US";

      this.recognition.onstart = () => {
        this.isRecording = true;
        this.updateMicButtonState();
      };

      this.recognition.onend = () => {
        this.isRecording = false;
        this.updateMicButtonState();
      };

      this.recognition.onresult = (event) => {
        const transcriptText = event.results[0][0].transcript;
        const chatInput = document.getElementById("interview-chat-input");
        if (chatInput) {
          chatInput.value = (chatInput.value + " " + transcriptText).trim();
        }
      };

      this.recognition.onerror = (e) => {
        console.error("Speech recognition error", e);
        this.isRecording = false;
        this.updateMicButtonState();
      };
    }
  },

  speakText(text) {
    if (!this.isVoiceEnabled || !window.speechSynthesis) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    // Remove markup symbols from speech output
    const cleanText = text.replace(/\[SIMULATION FALLBACK\]/gi, "").trim();

    this.speechSynthesisUtterance = new SpeechSynthesisUtterance(cleanText);
    
    // Try to find a nice English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes("en-US") && v.name.includes("Google")) 
      || voices.find(v => v.lang.includes("en")) 
      || voices[0];
      
    if (englishVoice) {
      this.speechSynthesisUtterance.voice = englishVoice;
    }
    
    window.speechSynthesis.speak(this.speechSynthesisUtterance);
  },

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.isInterviewRunning) {
      this.renderChatInterface(container);
    } else {
      this.renderSetupInterface(container);
    }
  },

  renderSetupInterface(container) {
    const rolesHtml = window.mockData.jobRoles.map(role => `
      <div class="setup-role-card ${this.selectedRole === role.id ? 'selected' : ''}" data-role-id="${role.id}">
        <div class="setup-role-icon">${role.icon}</div>
        <div>
          <h3 style="font-weight:600; font-size:1.05rem;">${role.title}</h3>
          <p style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.25rem;">${role.description}</p>
        </div>
      </div>
    `).join("");

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Mock Interview Coach</h1>
          <p>Practice live interviews and receive detailed technical evaluations</p>
        </div>
      </div>

      <div class="setup-container glass-card">
        <h2 style="font-family:var(--font-heading); font-size:1.35rem; font-weight:600; margin-bottom:1rem;">1. Select Job Role</h2>
        <div style="display:flex; flex-direction:column; gap:0.75rem;">
          ${rolesHtml}
        </div>

        <h2 style="font-family:var(--font-heading); font-size:1.35rem; font-weight:600; margin-top:2rem; margin-bottom:1rem;">2. Select Focus Type</h2>
        <div style="display:flex; gap:1rem;">
          <button class="btn ${this.selectedType === 'technical' ? 'btn-primary' : 'btn-secondary'}" data-type="technical" style="flex:1;">Technical</button>
          <button class="btn ${this.selectedType === 'behavioral' ? 'btn-primary' : 'btn-secondary'}" data-type="behavioral" style="flex:1;">Behavioral</button>
          <button class="btn ${this.selectedType === 'systemDesign' ? 'btn-primary' : 'btn-secondary'}" data-type="systemDesign" style="flex:1;">System Design</button>
        </div>

        <h2 style="font-family:var(--font-heading); font-size:1.35rem; font-weight:600; margin-top:2rem; margin-bottom:1rem;">3. Audio Options</h2>
        <label style="display:flex; align-items:center; gap:0.75rem; cursor:pointer;">
          <input type="checkbox" id="checkbox-voice" ${this.isVoiceEnabled ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--color-primary);" />
          <span style="font-weight:500;">Enable AI Voice Output (Text-to-Speech)</span>
        </label>

        <button id="btn-start-interview" class="btn btn-accent" style="margin-top:2.5rem; width:100%; color:var(--bg-dark); font-size:1.1rem; padding:1rem;">
          🚀 Start Interview Session
        </button>
      </div>
    `;

    this.bindSetupEvents();
  },

  bindSetupEvents() {
    const cards = document.querySelectorAll(".setup-role-card");
    cards.forEach(card => {
      card.addEventListener("click", () => {
        this.selectedRole = card.getAttribute("data-role-id");
        this.render();
      });
    });

    const typeButtons = document.querySelectorAll("[data-type]");
    typeButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        this.selectedType = btn.getAttribute("data-type");
        this.render();
      });
    });

    const voiceCheck = document.getElementById("checkbox-voice");
    if (voiceCheck) {
      voiceCheck.addEventListener("change", (e) => {
        this.isVoiceEnabled = e.target.checked;
      });
    }

    const startBtn = document.getElementById("btn-start-interview");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        this.startInterview();
      });
    }
  },

  async startInterview() {
    this.isInterviewRunning = true;
    this.history = [];
    this.currentQuestionIndex = 0;
    this.isThinking = true;
    this.render();

    // Generate first question
    try {
      const q = await window.ai.generateNextQuestion(this.selectedRole, this.selectedType, this.history, this.currentQuestionIndex);
      this.history.push({ role: "assistant", text: q });
      this.isThinking = false;
      this.render();
      this.speakText(q);
    } catch (e) {
      this.isThinking = false;
      this.history.push({ role: "assistant", text: "Hello! There was a connection issue initiating the interview. Let's start with a basic question: Tell me about yourself and your background." });
      this.render();
    }
  },

  renderChatInterface(container) {
    const currentRole = window.mockData.jobRoles.find(r => r.id === this.selectedRole);
    
    // Generate chat history bubble list
    const bubblesHtml = this.history.map(msg => `
      <div class="chat-bubble ${msg.role === 'assistant' ? 'ai' : 'user'}">
        <div class="chat-sender">${msg.role === 'assistant' ? 'Interviewer' : 'You'}</div>
        <div>${msg.text}</div>
      </div>
    `).join("");

    const thinkingHtml = this.isThinking ? `
      <div class="thinking-indicator">
        <div class="thinking-dot"></div>
        <div class="thinking-dot"></div>
        <div class="thinking-dot"></div>
      </div>
    ` : "";

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Hiring Panel: ${currentRole?.title}</h1>
          <p>Question ${Math.min(this.currentQuestionIndex + 1, 5)} of 5 • Focus: ${this.selectedType.charAt(0).toUpperCase() + this.selectedType.slice(1)}</p>
        </div>
        <button id="btn-quit-interview" class="btn btn-secondary" style="border-color:var(--color-danger); color:var(--color-danger);">
          Quit Session
        </button>
      </div>

      <div class="chat-container">
        <!-- Scrollable Messages -->
        <div class="chat-messages" id="interview-chat-messages">
          ${bubblesHtml}
          ${thinkingHtml}
        </div>

        <!-- Controls Form -->
        <div class="chat-controls">
          <input type="text" id="interview-chat-input" class="form-control chat-input" placeholder="Type your answer here..." autocomplete="off" ${this.isThinking ? 'disabled' : ''} />
          
          ${this.recognition ? `
            <button id="btn-mic-record" class="btn-mic ${this.isRecording ? 'recording' : ''}" title="Speak answer" ${this.isThinking ? 'disabled' : ''}>
              🎤
            </button>
          ` : ''}

          <button id="btn-send-answer" class="btn btn-primary" ${this.isThinking ? 'disabled' : ''}>
            Send Answer
          </button>
        </div>
      </div>
    `;

    // Scroll to bottom
    const msgBox = document.getElementById("interview-chat-messages");
    if (msgBox) {
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    this.bindChatEvents();
  },

  bindChatEvents() {
    const input = document.getElementById("interview-chat-input");
    const sendBtn = document.getElementById("btn-send-answer");
    const micBtn = document.getElementById("btn-mic-record");
    const quitBtn = document.getElementById("btn-quit-interview");

    if (input) {
      input.focus();
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !this.isThinking && input.value.trim()) {
          this.submitAnswer(input.value.trim());
        }
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener("click", () => {
        if (input && input.value.trim()) {
          this.submitAnswer(input.value.trim());
        }
      });
    }

    if (micBtn && this.recognition) {
      micBtn.addEventListener("click", () => {
        if (this.isRecording) {
          this.recognition.stop();
        } else {
          this.recognition.start();
        }
      });
    }

    if (quitBtn) {
      quitBtn.addEventListener("click", () => {
        if (confirm("Are you sure you want to end this interview practice session? Progress will not be saved.")) {
          // Cancel speech
          if (window.speechSynthesis) window.speechSynthesis.cancel();
          this.isInterviewRunning = false;
          this.render();
        }
      });
    }
  },

  updateMicButtonState() {
    const micBtn = document.getElementById("btn-mic-record");
    if (micBtn) {
      micBtn.className = `btn-mic ${this.isRecording ? 'recording' : ''}`;
    }
  },

  async submitAnswer(answer) {
    if (window.speechSynthesis) window.speechSynthesis.cancel(); // Mute if speaking

    this.history.push({ role: "user", text: answer });
    this.isThinking = true;
    this.render();

    this.currentQuestionIndex++;

    if (this.currentQuestionIndex >= 5) {
      // End of Interview
      this.history.push({ role: "assistant", text: "Thank you for sharing that. This concludes our mock interview. I will now process your responses and generate an evaluation report." });
      this.isThinking = true;
      this.render();
      this.speakText("Thank you for sharing that. This concludes our mock interview. I will now process your responses and generate an evaluation report.");
      
      // Delay slightly before evaluation
      setTimeout(async () => {
        await this.generateReport();
      }, 2500);
    } else {
      // Next Question
      try {
        const nextQ = await window.ai.generateNextQuestion(this.selectedRole, this.selectedType, this.history, this.currentQuestionIndex);
        this.history.push({ role: "assistant", text: nextQ });
        this.isThinking = false;
        this.render();
        this.speakText(nextQ);
      } catch (e) {
        this.isThinking = false;
        const fallback = "Let's explore your design skills. How would you handle scaling this application under high traffic demands?";
        this.history.push({ role: "assistant", text: fallback });
        this.render();
        this.speakText(fallback);
      }
    }
  },

  async generateReport() {
    try {
      const evaluation = await window.ai.evaluateInterview(this.selectedRole, this.selectedType, this.history);
      this.renderReport(evaluation);
    } catch (e) {
      alert("Error evaluating interview. Returning to setup screen.");
      this.isInterviewRunning = false;
      this.render();
    }
  },

  renderReport(evalData) {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    // Calculate circular stroke offset
    const strokeRadius = 60;
    const strokeCircumference = 2 * Math.PI * strokeRadius;
    const strokeOffset = strokeCircumference - (evalData.overallScore / 100) * strokeCircumference;

    const currentRole = window.mockData.jobRoles.find(r => r.id === this.selectedRole);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Evaluation Report</h1>
          <p>${currentRole?.title} | Focus: ${this.selectedType.charAt(0).toUpperCase() + this.selectedType.slice(1)}</p>
        </div>
      </div>

      <div class="glass-card" style="display:flex; flex-direction:column; gap:2rem;">
        <!-- Scores Grid -->
        <div class="eval-grid">
          <div class="score-circle-wrapper">
            <div class="score-circle">
              <svg>
                <circle class="bg" cx="70" cy="70" r="${strokeRadius}"></circle>
                <circle class="progress" cx="70" cy="70" r="${strokeRadius}" stroke-dasharray="${strokeCircumference}" stroke-dashoffset="${strokeOffset}"></circle>
              </svg>
              <div class="score-text-center">
                ${evalData.overallScore}%
                <span>Grade ${evalData.grade}</span>
              </div>
            </div>
            <h3 style="margin-top:1rem; font-weight:700;">Overall readiness</h3>
          </div>

          <div class="eval-details-card" style="justify-content:center;">
            <div class="progress-bar-group">
              <div class="progress-bar-label">
                <span>Technical & Domain Depth</span>
                <span>${evalData.technicalScore}%</span>
              </div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${evalData.technicalScore}%;"></div>
              </div>
            </div>
            <div class="progress-bar-group">
              <div class="progress-bar-label">
                <span>Communication & Structuring</span>
                <span>${evalData.communicationScore}%</span>
              </div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${evalData.communicationScore}%; background:linear-gradient(90deg, var(--color-secondary), hsl(195, 90%, 50%));"></div>
              </div>
            </div>
            
            <p style="color:var(--text-secondary); margin-top:1rem; font-size:0.95rem; line-height:1.5;">
              ${evalData.detailedFeedback}
            </p>
          </div>
        </div>

        <hr style="border:0; border-top:1px solid var(--border-color);" />

        <!-- Highlights Grid -->
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem;">
          <div>
            <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:600; margin-bottom:0.75rem; color:var(--color-success);">✓ Key Strengths</h3>
            <ul class="list-styled strengths">
              ${evalData.strengths.map(s => `<li>${s}</li>`).join("")}
            </ul>
          </div>
          <div>
            <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:600; margin-bottom:0.75rem; color:var(--color-danger);">⚠ Areas for Growth</h3>
            <ul class="list-styled weaknesses">
              ${evalData.weaknesses.map(w => `<li>${w}</li>`).join("")}
            </ul>
          </div>
        </div>

        <hr style="border:0; border-top:1px solid var(--border-color);" />

        <!-- Actionable Tips -->
        <div>
          <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:600; margin-bottom:0.75rem; color:var(--color-warning);">💡 Coach Action Plan</h3>
          <ul class="list-styled tips">
            ${evalData.actionableTips.map(t => `<li>${t}</li>`).join("")}
          </ul>
        </div>

        <!-- Finish Buttons -->
        <div style="display:flex; justify-content:flex-end; gap:1rem; margin-top:1rem;">
          <button id="btn-save-report" class="btn btn-primary">
            ✓ Save & Finish Session
          </button>
        </div>
      </div>
    `;

    document.getElementById("btn-save-report").addEventListener("click", () => {
      // Save session details
      window.db.saveInterview({
        roleId: this.selectedRole,
        roleTitle: currentRole?.title,
        type: this.selectedType,
        evaluation: evalData,
        chatLength: this.history.length
      });

      this.isInterviewRunning = false;
      this.render();
      
      // Navigate user back to dashboard
      const dashboardLink = document.querySelector("[data-target=dashboard-section]");
      if (dashboardLink) dashboardLink.click();
    });
  }
};

// Expose globally
window.interview = interview;
