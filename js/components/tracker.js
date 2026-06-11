const tracker = {
  containerId: "tracker-section",

  init() {
    this.render();
  },

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const interviews = window.db.getInterviews();
    const resumes = window.db.getResumes();
    const quizzes = window.db.getQuizzes();
    const stats = window.db.getStats();

    // Aggregate all history chronologically
    const allActivities = [];
    interviews.forEach(i => allActivities.push({ type: "Interview", date: i.date, score: i.evaluation.overallScore, label: `${i.roleTitle} Interview` }));
    resumes.forEach(r => allActivities.push({ type: "Resume", date: r.date, score: r.score, label: `${r.roleTitle} ATS check` }));
    quizzes.forEach(q => allActivities.push({ type: "Quiz", date: q.date, score: q.percentage, label: `${q.roleTitle} Quiz` }));
    
    // Sort oldest to newest for the graph
    allActivities.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Calculate badges
    const badges = this.calculateBadges(interviews, resumes, quizzes);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Performance Analytics</h1>
          <p>Track your evaluation stats and unlocked career prep badges</p>
        </div>
      </div>

      <div class="tracker-charts-grid">
        <!-- SVG Progression Chart -->
        <div class="glass-card">
          <h3 class="panel-title">📈 Score Progression</h3>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1rem;">Your scores over time across all activities.</p>
          <div class="svg-chart-container">
            ${this.renderSvgChart(allActivities)}
          </div>
        </div>

        <!-- Badges Shelf -->
        <div class="glass-card">
          <h3 class="panel-title">🏆 Unlocked Badges</h3>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1rem;">Unlock achievements by completing activities.</p>
          <div class="badge-grid">
            ${badges.map(b => `
              <div class="badge-item ${b.locked ? 'locked' : ''}">
                <div class="badge-graphic">${b.icon}</div>
                <div class="badge-title">${b.name}</div>
                <div style="font-size:0.65rem; color:var(--text-muted); margin-top:0.25rem;">${b.desc}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      <!-- History Log Table -->
      <div class="glass-card" style="margin-top:1.5rem;">
        <h3 class="panel-title" style="margin-bottom:1rem;">📜 Activity Log</h3>
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; text-align:left; font-size:0.9rem;">
            <thead>
              <tr style="border-bottom:1px solid var(--border-color); color:var(--text-muted); font-weight:600;">
                <th style="padding:0.75rem;">Activity Type</th>
                <th style="padding:0.75rem;">Job Focus</th>
                <th style="padding:0.75rem;">Completion Date</th>
                <th style="padding:0.75rem; text-align:right;">Scoring</th>
              </tr>
            </thead>
            <tbody>
              ${this.renderTableRows(allActivities)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderSvgChart(activities) {
    if (activities.length < 2) {
      return `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:var(--text-muted); gap:0.5rem;">
          <span style="font-size:2rem;">📊</span>
          <p style="font-size:0.9rem;">Complete at least 2 sessions to view progress curves.</p>
        </div>
      `;
    }

    const width = 500;
    const height = 220;
    const paddingLeft = 40;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;

    const chartW = width - paddingLeft - paddingRight;
    const chartH = height - paddingTop - paddingBottom;

    // Generate coordinates
    const points = activities.map((act, idx) => {
      const x = paddingLeft + (idx / (activities.length - 1)) * chartW;
      const y = paddingTop + chartH - (act.score / 100) * chartH;
      return { x, y, score: act.score, type: act.type };
    });

    // Generate grid lines
    const gridLines = [0, 25, 50, 75, 100].map(val => {
      const y = paddingTop + chartH - (val / 100) * chartH;
      return `
        <line class="chart-grid-line" x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" />
        <text class="chart-axis-text" x="${paddingLeft - 10}" y="${y + 4}" text-anchor="end">${val}%</text>
      `;
    }).join("");

    // Draw lines path
    const pathD = points.reduce((acc, curr, idx) => {
      return acc + `${idx === 0 ? 'M' : 'L'} ${curr.x} ${curr.y} `;
    }, "");

    // Draw closed area path for gradient fill
    const areaD = pathD + `L ${points[points.length - 1].x} ${paddingTop + chartH} L ${points[0].x} ${paddingTop + chartH} Z`;

    // Draw dots
    const dotsHtml = points.map(pt => `
      <circle class="chart-dot" cx="${pt.x}" cy="${pt.y}">
        <title>${pt.type}: ${pt.score}%</title>
      </circle>
    `).join("");

    // Date X axis text (draw labels for start, middle, end)
    let xAxisLabels = "";
    if (activities.length > 0) {
      const drawLabel = (idx, anchor) => {
        const date = new Date(activities[idx].date);
        const formatStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        const pt = points[idx];
        return `<text class="chart-axis-text" x="${pt.x}" y="${height - 8}" text-anchor="${anchor}">${formatStr}</text>`;
      };
      
      xAxisLabels += drawLabel(0, "start");
      if (activities.length > 2) {
        xAxisLabels += drawLabel(Math.floor(activities.length / 2), "middle");
      }
      xAxisLabels += drawLabel(activities.length - 1, "end");
    }

    return `
      <svg viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-primary)" />
            <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path class="chart-area" d="${areaD}" />
        <path class="chart-line" d="${pathD}" />
        ${dotsHtml}
        ${xAxisLabels}
      </svg>
    `;
  },

  calculateBadges(interviews, resumes, quizzes) {
    const totalCount = interviews.length + resumes.length + quizzes.length;
    const apiKey = window.db.getApiKey();

    const badgeList = [
      {
        id: "first_flight",
        name: "First Flight",
        desc: "Complete any activity",
        icon: "🚀",
        locked: totalCount === 0
      },
      {
        id: "interview_novice",
        name: "Interview Novice",
        desc: "Complete first mock session",
        icon: "🎙",
        locked: interviews.length === 0
      },
      {
        id: "interview_pro",
        name: "Interview Pro",
        desc: "Complete 3 mock sessions",
        icon: "👔",
        locked: interviews.length < 3
      },
      {
        id: "ats_master",
        name: "ATS Master",
        desc: "Score 80%+ on Resume check",
        icon: "📑",
        locked: !resumes.some(r => r.score >= 80)
      },
      {
        id: "perfect_score",
        name: "Perfect Score",
        desc: "Get 100% on any Quiz",
        icon: "🎓",
        locked: !quizzes.some(q => q.percentage === 100)
      },
      {
        id: "api_integrator",
        name: "AI Advanced",
        desc: "Configure Gemini API Key",
        icon: "🤖",
        locked: !apiKey
      }
    ];

    return badgeList;
  },

  renderTableRows(activities) {
    if (activities.length === 0) {
      return `
        <tr>
          <td colspan="4" style="padding:1.5rem; text-align:center; color:var(--text-muted);">
            No activities completed yet. Start practicing to see logs!
          </td>
        </tr>
      `;
    }

    // Sort newest to oldest for the table view
    const sortedNewest = [...activities].reverse();

    return sortedNewest.map(act => {
      const date = new Date(act.date);
      const dateStr = date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      
      let badgeClass = "badge-primary";
      if (act.type === "Resume") badgeClass = "badge-success";
      if (act.type === "Quiz") badgeClass = "badge-warning";

      return `
        <tr style="border-bottom:1px solid var(--border-color); color:var(--text-secondary);">
          <td style="padding:0.75rem;">
            <span class="badge ${badgeClass}">${act.type}</span>
          </td>
          <td style="padding:0.75rem; font-weight:500; color:var(--text-primary);">${act.label}</td>
          <td style="padding:0.75rem;">${dateStr}</td>
          <td style="padding:0.75rem; text-align:right; font-weight:bold; color:var(--color-secondary);">${act.score}%</td>
        </tr>
      `;
    }).join("");
  }
};

// Expose globally
window.tracker = tracker;
