// Configure PDF.js Worker
if (window.pdfjsLib) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
}

const resume = {
  containerId: "resume-section",

  // State
  selectedRole: "",
  resumeText: "",
  fileName: "",
  fileSize: "",
  isAnalyzing: false,
  isParsingFile: false,
  analysisResult: null,

  init() {
    this.selectedRole = window.mockData.jobRoles[0]?.id || "";
    this.render();
  },

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.analysisResult) {
      this.renderResults(container);
    } else {
      this.renderInputForm(container);
    }
  },

  renderInputForm(container) {
    const rolesOptions = window.mockData.jobRoles.map(role => `
      <option value="${role.id}" ${this.selectedRole === role.id ? 'selected' : ''}>${role.title}</option>
    `).join("");

    // Calculate real-time stats for the live checklist
    const textLower = this.resumeText.toLowerCase();
    const wordCount = this.resumeText.split(/\s+/).filter(Boolean).length;
    const hasEmail = textLower.includes("@") || textLower.includes("email");
    const hasPhone = textLower.includes("phone") || /\+?\d[\d -]{8,12}/.test(this.resumeText);
    const hasExp = textLower.includes("experience") || textLower.includes("history") || textLower.includes("work");
    const hasEdu = textLower.includes("education") || textLower.includes("degree") || textLower.includes("university") || textLower.includes("college");
    
    const actionVerbs = ["managed", "designed", "engineered", "led", "developed", "built", "implemented", "optimized", "increased", "decreased", "coordinated", "collaborated"];
    const foundVerbsCount = actionVerbs.filter(verb => textLower.includes(verb)).length;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>ATS Resume Analyzer</h1>
          <p>Scan and optimize your resume keywords, formatting, and ATS compatibility</p>
        </div>
      </div>

      <div class="resume-layout">
        <!-- Left: Upload/Paste Panel -->
        <div class="glass-card" style="display:flex; flex-direction:column; gap:1.25rem;">
          <h2 style="font-family:var(--font-heading); font-size:1.35rem; font-weight:600; display:flex; align-items:center; gap:0.5rem;">
            <span>📄</span> Resume Details
          </h2>
          
          <div class="form-group">
            <label for="resume-target-role">Select Target Job Role</label>
            <select id="resume-target-role" class="form-control">
              ${rolesOptions}
            </select>
          </div>

          <div class="form-group">
            <label>Upload Document (.pdf, .docx, .txt)</label>
            <div id="resume-drop-zone" class="upload-area" style="position:relative;">
              ${this.isParsingFile ? `
                <div style="display:flex; flex-direction:column; align-items:center; gap:0.75rem; justify-content:center; height:100%;">
                  <div class="thinking-indicator" style="align-self:center;">
                    <div class="thinking-dot" style="background-color:var(--color-secondary);"></div>
                    <div class="thinking-dot" style="background-color:var(--color-secondary);"></div>
                    <div class="thinking-dot" style="background-color:var(--color-secondary);"></div>
                  </div>
                  <p style="font-weight:600; color:var(--color-secondary);">Extracting document text...</p>
                </div>
              ` : this.fileName ? `
                <div style="display:flex; flex-direction:column; align-items:center; gap:0.5rem; justify-content:center;">
                  <span style="font-size:2.5rem;">📄</span>
                  <p style="font-weight:600; color:var(--color-success);">${this.fileName}</p>
                  <p style="font-size:0.75rem; color:var(--text-muted);">${this.fileSize}</p>
                  <button type="button" id="btn-clear-file" class="btn btn-secondary" style="padding:0.25rem 0.75rem; font-size:0.75rem; margin-top:0.5rem; border-color:var(--color-danger); color:var(--color-danger);">Remove File</button>
                </div>
              ` : `
                <span class="upload-icon">📥</span>
                <p style="font-weight:600; font-size:0.95rem;">Drag and drop CV document here</p>
                <p style="font-size:0.8rem; color:var(--text-muted);">Supports PDF, DOCX, and TXT files</p>
              `}
              <input type="file" id="resume-file-input" accept=".pdf,.docx,.txt" style="display:none;" />
            </div>
          </div>

          <div class="form-group">
            <label for="resume-text-input">Edit / Paste Resume Text Content</label>
            <textarea id="resume-text-input" class="form-control" style="height:220px; font-family:var(--font-body); resize:vertical;" placeholder="Paste your full resume text here to analyze or fine-tune skills...">${this.resumeText}</textarea>
          </div>

          <button id="btn-run-analysis" class="btn btn-primary" style="padding:1rem; font-size:1.05rem;" ${this.isAnalyzing || this.isParsingFile ? 'disabled' : ''}>
            ${this.isAnalyzing ? '⚡ Analyzing CV Alignment...' : '🔍 Analyze Resume Match'}
          </button>
        </div>

        <!-- Right: Live Heuristic Checklist & Guidelines -->
        <div class="dashboard-panel">
          <div class="glass-card" style="position:relative; overflow:hidden;">
            <div style="position:absolute; top:0; right:0; width:80px; height:80px; background:radial-gradient(circle, var(--color-primary-glow) 0%, transparent 70%); pointer-events:none;"></div>
            <h3 class="panel-title" style="margin-bottom:0.75rem;">⚡ Real-time Scan Checks</h3>
            <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:1.25rem;">A brief preview of key items detected in the pasted text:</p>
            
            <div style="display:flex; flex-direction:column; gap:0.85rem;">
              
              <div style="display:flex; align-items:center; justify-content:between; font-size:0.9rem;">
                <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                  <span style="font-size:1.1rem;">📝</span>
                  <span>Length: <b>${wordCount} words</b></span>
                </div>
                <span class="badge ${wordCount >= 300 ? 'badge-success' : 'badge-warning'}">
                  ${wordCount >= 300 ? 'Good' : 'Short'}
                </span>
              </div>

              <div style="display:flex; align-items:center; justify-content:between; font-size:0.9rem;">
                <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                  <span style="font-size:1.1rem;">📧</span>
                  <span>Contact Email Address</span>
                </div>
                <span class="badge ${hasEmail ? 'badge-success' : 'badge-warning'}">
                  ${hasEmail ? 'Found' : 'Missing'}
                </span>
              </div>

              <div style="display:flex; align-items:center; justify-content:between; font-size:0.9rem;">
                <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                  <span style="font-size:1.1rem;">📞</span>
                  <span>Phone Number</span>
                </div>
                <span class="badge ${hasPhone ? 'badge-success' : 'badge-warning'}">
                  ${hasPhone ? 'Found' : 'Missing'}
                </span>
              </div>

              <div style="display:flex; align-items:center; justify-content:between; font-size:0.9rem;">
                <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                  <span style="font-size:1.1rem;">💼</span>
                  <span>Work Experience Section</span>
                </div>
                <span class="badge ${hasExp ? 'badge-success' : 'badge-warning'}">
                  ${hasExp ? 'Found' : 'Missing'}
                </span>
              </div>

              <div style="display:flex; align-items:center; justify-content:between; font-size:0.9rem;">
                <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                  <span style="font-size:1.1rem;">🎓</span>
                  <span>Education / Degree Details</span>
                </div>
                <span class="badge ${hasEdu ? 'badge-success' : 'badge-warning'}">
                  ${hasEdu ? 'Found' : 'Missing'}
                </span>
              </div>

              <div style="display:flex; align-items:center; justify-content:between; font-size:0.9rem;">
                <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                  <span style="font-size:1.1rem;">🚀</span>
                  <span>Action Verbs count</span>
                </div>
                <span class="badge ${foundVerbsCount >= 4 ? 'badge-success' : 'badge-warning'}">
                  ${foundVerbsCount} detected
                </span>
              </div>

            </div>
          </div>

          <div class="glass-card">
            <h3 class="panel-title">🏆 Target Job Alignment</h3>
            <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:0.5rem; line-height:1.5;">
              Resumes that fail ATS checks usually contain non-standard fonts, text tables, custom layout components, or lack candidate contact info. To maximize scoring, paste clean formatted text sections without images or complex graphic wrappers.
            </p>
          </div>
        </div>
      </div>
    `;

    this.bindInputEvents();
  },

  bindInputEvents() {
    const roleSelect = document.getElementById("resume-target-role");
    const dropZone = document.getElementById("resume-drop-zone");
    const fileInput = document.getElementById("resume-file-input");
    const textInput = document.getElementById("resume-text-input");
    const runBtn = document.getElementById("btn-run-analysis");
    const clearBtn = document.getElementById("btn-clear-file");

    if (roleSelect) {
      roleSelect.addEventListener("change", (e) => {
        this.selectedRole = e.target.value;
      });
    }

    if (textInput) {
      textInput.addEventListener("input", (e) => {
        this.resumeText = e.target.value;
        // Re-render only checklist to avoid text cursor jump
        this.updateLiveChecklist();
      });
    }

    if (dropZone && fileInput) {
      dropZone.addEventListener("click", (e) => {
        // Avoid click conflict when clicking remove button
        if (e.target.id !== "btn-clear-file") {
          fileInput.click();
        }
      });
      
      dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.classList.add("dragover");
      });

      dropZone.addEventListener("dragleave", () => {
        dropZone.classList.remove("dragover");
      });

      dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("dragover");
        const file = e.dataTransfer.files[0];
        if (file) this.handleFile(file);
      });

      fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) this.handleFile(file);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.fileName = "";
        this.fileSize = "";
        this.resumeText = "";
        this.render();
      });
    }

    if (runBtn) {
      runBtn.addEventListener("click", () => {
        if (!this.resumeText.trim()) {
          alert("Please upload a file or paste your resume details first!");
          return;
        }
        this.executeAnalysis();
      });
    }
  },

  updateLiveChecklist() {
    const textLower = this.resumeText.toLowerCase();
    const wordCount = this.resumeText.split(/\s+/).filter(Boolean).length;
    const hasEmail = textLower.includes("@") || textLower.includes("email");
    const hasPhone = textLower.includes("phone") || /\+?\d[\d -]{8,12}/.test(this.resumeText);
    const hasExp = textLower.includes("experience") || textLower.includes("history") || textLower.includes("work");
    const hasEdu = textLower.includes("education") || textLower.includes("degree") || textLower.includes("university") || textLower.includes("college");
    const actionVerbs = ["managed", "designed", "engineered", "led", "developed", "built", "implemented", "optimized", "increased", "decreased", "coordinated", "collaborated"];
    const foundVerbsCount = actionVerbs.filter(verb => textLower.includes(verb)).length;

    // Direct DOM updates for smooth typing updates without losing input focus
    const badges = document.querySelectorAll(".resume-layout .badge");
    if (badges.length === 6) {
      // Length
      badges[0].className = `badge ${wordCount >= 300 ? 'badge-success' : 'badge-warning'}`;
      badges[0].textContent = wordCount >= 300 ? 'Good' : 'Short';
      document.querySelector(".resume-layout span b").textContent = `${wordCount} words`;

      // Email
      badges[1].className = `badge ${hasEmail ? 'badge-success' : 'badge-warning'}`;
      badges[1].textContent = hasEmail ? 'Found' : 'Missing';

      // Phone
      badges[2].className = `badge ${hasPhone ? 'badge-success' : 'badge-warning'}`;
      badges[2].textContent = hasPhone ? 'Found' : 'Missing';

      // Experience
      badges[3].className = `badge ${hasExp ? 'badge-success' : 'badge-warning'}`;
      badges[3].textContent = hasExp ? 'Found' : 'Missing';

      // Education
      badges[4].className = `badge ${hasEdu ? 'badge-success' : 'badge-warning'}`;
      badges[4].textContent = hasEdu ? 'Found' : 'Missing';

      // Action Verbs
      badges[5].className = `badge ${foundVerbsCount >= 4 ? 'badge-success' : 'badge-warning'}`;
      badges[5].textContent = `${foundVerbsCount} detected`;
    }
  },

  async handleFile(file) {
    this.fileName = file.name;
    this.fileSize = `${(file.size / 1024).toFixed(1)} KB`;
    this.isParsingFile = true;
    this.render();

    const fileExtension = file.name.split('.').pop().toLowerCase();
    
    try {
      if (fileExtension === "pdf") {
        if (!window.pdfjsLib) {
          throw new Error("PDF parser loading failed.");
        }
        const fileReader = new FileReader();
        fileReader.onload = async (e) => {
          try {
            const arrayBuffer = e.target.result;
            const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let extractedText = "";
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              extractedText += content.items.map(item => item.str).join(" ") + "\n";
            }
            this.resumeText = extractedText;
            this.isParsingFile = false;
            this.render();
          } catch (pdfErr) {
            console.error("PDF extraction error", pdfErr);
            alert("Failed to parse PDF file text. Please make sure the PDF contains readable text.");
            this.isParsingFile = false;
            this.fileName = "";
            this.render();
          }
        };
        fileReader.readAsArrayBuffer(file);

      } else if (fileExtension === "docx") {
        if (!window.mammoth) {
          throw new Error("Mammoth DOCX parser loading failed.");
        }
        const fileReader = new FileReader();
        fileReader.onload = async (e) => {
          try {
            const arrayBuffer = e.target.result;
            const result = await window.mammoth.extractRawText({ arrayBuffer: arrayBuffer });
            this.resumeText = result.value;
            this.isParsingFile = false;
            this.render();
          } catch (docxErr) {
            console.error("DOCX extraction error", docxErr);
            alert("Failed to parse Word Document content.");
            this.isParsingFile = false;
            this.fileName = "";
            this.render();
          }
        };
        fileReader.readAsArrayBuffer(file);

      } else {
        // Plain text fallback
        const fileReader = new FileReader();
        fileReader.onload = (e) => {
          this.resumeText = e.target.result;
          this.isParsingFile = false;
          this.render();
        };
        fileReader.readAsText(file);
      }
    } catch (err) {
      console.error("File loading error", err);
      alert("Error initiating file parser: " + err.message);
      this.isParsingFile = false;
      this.fileName = "";
      this.render();
    }
  },

  async executeAnalysis() {
    this.isAnalyzing = true;
    this.render();

    try {
      const results = await window.ai.analyzeResume(this.selectedRole, this.resumeText);
      this.analysisResult = results;
    } catch (e) {
      alert("Error analyzing resume. Please verify configuration or try again.");
    } finally {
      this.isAnalyzing = false;
      this.render();
    }
  },

  renderResults(container) {
    const r = this.analysisResult;
    const currentRole = window.mockData.jobRoles.find(role => role.id === this.selectedRole);

    // Dynamic stroke radius math for multiple gauges
    const getStrokeOffset = (score) => {
      const radius = 45;
      const circumference = 2 * Math.PI * radius;
      return circumference - (score / 100) * circumference;
    };

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>ATS Audit Report</h1>
          <p>Target Profile: <b>${currentRole?.title}</b></p>
        </div>
        <button id="btn-back-to-input" class="btn btn-secondary">
          ← Re-run Scanner
        </button>
      </div>

      <div class="glass-card" style="display:flex; flex-direction:column; gap:2rem;">
        
        <!-- Large Dashboard Score Widgets -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:1.5rem; text-align:center;">
          
          <!-- Gauge 1: Overall ATS Score -->
          <div class="glass-card" style="padding:1.5rem 1rem; border-color:var(--color-primary-glow);">
            <div class="score-circle" style="width:110px; height:110px; margin:0 auto;">
              <svg>
                <circle class="bg" cx="55" cy="55" r="45" style="stroke-width:8;"></circle>
                <circle class="progress" cx="55" cy="55" r="45" stroke-dasharray="${2 * Math.PI * 45}" stroke-dashoffset="${getStrokeOffset(r.score)}" style="stroke-width:8;"></circle>
              </svg>
              <div class="score-text-center" style="font-size:1.6rem; font-weight:800;">
                ${r.score}%
              </div>
            </div>
            <h4 style="margin-top:0.75rem; font-family:var(--font-heading); font-size:1rem; font-weight:700;">Overall Match</h4>
          </div>

          <!-- Gauge 2: Keyword Alignment -->
          <div class="glass-card" style="padding:1.5rem 1rem; border-color:var(--color-secondary-glow);">
            <div class="score-circle" style="width:110px; height:110px; margin:0 auto;">
              <svg>
                <circle class="bg" cx="55" cy="55" r="45" style="stroke-width:8;"></circle>
                <circle class="progress progress-secondary" cx="55" cy="55" r="45" stroke-dasharray="${2 * Math.PI * 45}" stroke-dashoffset="${getStrokeOffset(r.keywordMatchScore)}" style="stroke-width:8;"></circle>
              </svg>
              <div class="score-text-center" style="font-size:1.6rem; font-weight:800;">
                ${r.keywordMatchScore}%
              </div>
            </div>
            <h4 style="margin-top:0.75rem; font-family:var(--font-heading); font-size:1rem; font-weight:700;">Keywords Fit</h4>
          </div>

          <!-- Gauge 3: Formatting & Layout -->
          <div class="glass-card" style="padding:1.5rem 1rem; border-color:hsla(145, 80%, 45%, 0.15);">
            <div class="score-circle" style="width:110px; height:110px; margin:0 auto;">
              <svg>
                <circle class="bg" cx="55" cy="55" r="45" style="stroke-width:8;"></circle>
                <circle class="progress progress-success" cx="55" cy="55" r="45" stroke-dasharray="${2 * Math.PI * 45}" stroke-dashoffset="${getStrokeOffset(r.formattingScore)}" style="stroke-width:8;"></circle>
              </svg>
              <div class="score-text-center" style="font-size:1.6rem; font-weight:800;">
                ${r.formattingScore}%
              </div>
            </div>
            <h4 style="margin-top:0.75rem; font-family:var(--font-heading); font-size:1rem; font-weight:700;">ATS Formatting</h4>
          </div>

          <!-- Gauge 4: Content Depth -->
          <div class="glass-card" style="padding:1.5rem 1rem; border-color:hsla(38, 95%, 55%, 0.15);">
            <div class="score-circle" style="width:110px; height:110px; margin:0 auto;">
              <svg>
                <circle class="bg" cx="55" cy="55" r="45" style="stroke-width:8;"></circle>
                <circle class="progress progress-warning" cx="55" cy="55" r="45" stroke-dasharray="${2 * Math.PI * 45}" stroke-dashoffset="${getStrokeOffset(r.contentQualityScore)}" style="stroke-width:8;"></circle>
              </svg>
              <div class="score-text-center" style="font-size:1.6rem; font-weight:800;">
                ${r.contentQualityScore}%
              </div>
            </div>
            <h4 style="margin-top:0.75rem; font-family:var(--font-heading); font-size:1rem; font-weight:700;">Content Quality</h4>
          </div>

        </div>

        <hr style="border:0; border-top:1px solid var(--border-color);" />

        <!-- Highlights & Action Recommendations Grid -->
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem;">
          <div>
            <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:600; margin-bottom:0.75rem; color:var(--color-success);">✓ Passed Audits</h3>
            <ul class="list-styled strengths">
              ${r.strengths.map(s => `<li>${s}</li>`).join("")}
            </ul>
          </div>
          <div>
            <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:600; margin-bottom:0.75rem; color:var(--color-danger);">⚠ Required Adjustments</h3>
            <ul class="list-styled weaknesses">
              ${r.improvementPoints.map(p => `<li>${p}</li>`).join("")}
            </ul>
          </div>
        </div>

        <hr style="border:0; border-top:1px solid var(--border-color);" />

        <!-- Keywords Analysis -->
        <div>
          <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:600; margin-bottom:0.5rem; display:flex; align-items:center; gap:0.5rem;">
            <span>🔑</span> ATS Keyword Check
          </h3>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.25rem;">We scan for core vocabulary matching industry-specific standards for this role.</p>
          
          <h4 style="font-size:0.9rem; font-weight:600; margin-bottom:0.5rem; color:var(--color-success);">Matched Role Vocabulary (${r.matchedKeywords.length})</h4>
          <div class="keyword-badge-container" style="margin-bottom:1.5rem;">
            ${r.matchedKeywords.map(kw => `<span class="kw-badge matched">${kw}</span>`).join("")}
            ${r.matchedKeywords.length === 0 ? '<span style="font-size:0.85rem; color:var(--text-muted);">No matching terms found. Try to include skills listed below.</span>' : ''}
          </div>

          <h4 style="font-size:0.9rem; font-weight:600; margin-bottom:0.5rem; color:var(--color-danger);">Missing Key Terms (${r.missingKeywords.length})</h4>
          <div class="keyword-badge-container">
            ${r.missingKeywords.map(kw => `<span class="kw-badge missing">${kw}</span>`).join("")}
            ${r.missingKeywords.length === 0 ? '<span style="font-size:0.85rem; color:var(--color-success);">Excellent! All standard role vocabulary is present.</span>' : ''}
          </div>
        </div>

        <!-- Finish Buttons -->
        <div style="display:flex; justify-content:flex-end; gap:1rem; margin-top:1rem;">
          <button id="btn-save-resume" class="btn btn-primary" style="padding:0.75rem 2rem;">
            ✓ Save Record & Dashboard
          </button>
        </div>
      </div>
    `;

    document.getElementById("btn-back-to-input").addEventListener("click", () => {
      this.analysisResult = null;
      this.render();
    });

    document.getElementById("btn-save-resume").addEventListener("click", () => {
      // Save details to database
      window.db.saveResumeAnalysis({
        roleId: this.selectedRole,
        roleTitle: currentRole?.title,
        score: r.score,
        matchedCount: r.matchedKeywords.length,
        missingCount: r.missingKeywords.length,
        issuesCount: r.formattingIssues.length
      });

      this.analysisResult = null;
      this.fileName = "";
      this.fileSize = "";
      this.resumeText = "";
      this.render();
      
      // Navigate to dashboard
      const dashboardLink = document.querySelector("[data-target=dashboard-section]");
      if (dashboardLink) dashboardLink.click();
    });
  }
};

// Expose globally
window.resume = resume;
