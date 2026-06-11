const db = {
  // Key names
  KEYS: {
    API_KEY: "ai_coach_gemini_key",
    THEME: "ai_coach_theme",
    INTERVIEWS: "ai_coach_interviews",
    RESUMES: "ai_coach_resumes",
    QUIZZES: "ai_coach_quizzes",
    USER_PROFILE: "ai_coach_user_profile"
  },

  // Generic getter/setter helper
  get(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch (e) {
      console.error("Error reading from localStorage", e);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("Error writing to localStorage", e);
      return false;
    }
  },

  // API Key management
  getApiKey() {
    return this.get(this.KEYS.API_KEY, "");
  },

  setApiKey(key) {
    return this.set(this.KEYS.API_KEY, key.trim());
  },

  clearApiKey() {
    try {
      localStorage.removeItem(this.KEYS.API_KEY);
      return true;
    } catch (e) {
      return false;
    }
  },

  // Theme management
  getTheme() {
    return this.get(this.KEYS.THEME, "dark");
  },

  setTheme(theme) {
    return this.set(this.KEYS.THEME, theme);
  },

  // Interview History
  getInterviews() {
    return this.get(this.KEYS.INTERVIEWS, []);
  },

  saveInterview(interview) {
    const list = this.getInterviews();
    const newInterview = {
      id: "int_" + Date.now(),
      date: new Date().toISOString(),
      ...interview
    };
    list.unshift(newInterview);
    this.set(this.KEYS.INTERVIEWS, list);
    return newInterview;
  },

  // Resume History
  getResumes() {
    return this.get(this.KEYS.RESUMES, []);
  },

  saveResumeAnalysis(analysis) {
    const list = this.getResumes();
    const newAnalysis = {
      id: "res_" + Date.now(),
      date: new Date().toISOString(),
      ...analysis
    };
    list.unshift(newAnalysis);
    this.set(this.KEYS.RESUMES, list);
    return newAnalysis;
  },

  // Quiz History
  getQuizzes() {
    return this.get(this.KEYS.QUIZZES, []);
  },

  saveQuizScore(quizScore) {
    const list = this.getQuizzes();
    const newScore = {
      id: "q_" + Date.now(),
      date: new Date().toISOString(),
      ...quizScore
    };
    list.unshift(newScore);
    this.set(this.KEYS.QUIZZES, list);
    return newScore;
  },

  // Profile Management
  getProfile() {
    return this.get(this.KEYS.USER_PROFILE, {
      name: "Guest User",
      title: "Aspiring Candidate",
      bio: "Looking to prep for my next career leap!"
    });
  },

  saveProfile(profile) {
    return this.set(this.KEYS.USER_PROFILE, profile);
  },

  // Analytical aggregates
  getStats() {
    const interviews = this.getInterviews();
    const resumes = this.getResumes();
    const quizzes = this.getQuizzes();

    // Average interview score
    let avgInterviewScore = 0;
    if (interviews.length > 0) {
      const sum = interviews.reduce((acc, curr) => acc + (curr.evaluation.overallScore || 0), 0);
      avgInterviewScore = Math.round(sum / interviews.length);
    }

    // Average resume score
    let avgResumeScore = 0;
    if (resumes.length > 0) {
      const sum = resumes.reduce((acc, curr) => acc + (curr.score || 0), 0);
      avgResumeScore = Math.round(sum / resumes.length);
    }

    // Average quiz score
    let avgQuizScore = 0;
    if (quizzes.length > 0) {
      const sum = quizzes.reduce((acc, curr) => acc + (curr.percentage || 0), 0);
      avgQuizScore = Math.round(sum / quizzes.length);
    }

    return {
      interviewsCount: interviews.length,
      resumesCount: resumes.length,
      quizzesCount: quizzes.length,
      avgInterviewScore,
      avgResumeScore,
      avgQuizScore,
      totalActivities: interviews.length + resumes.length + quizzes.length
    };
  },

  // Clear all data (for resetting app)
  resetAll() {
    try {
      localStorage.removeItem(this.KEYS.API_KEY);
      localStorage.removeItem(this.KEYS.THEME);
      localStorage.removeItem(this.KEYS.INTERVIEWS);
      localStorage.removeItem(this.KEYS.RESUMES);
      localStorage.removeItem(this.KEYS.QUIZZES);
      localStorage.removeItem(this.KEYS.USER_PROFILE);
      return true;
    } catch (e) {
      return false;
    }
  }
};

// Expose db globally or export depending on context
if (typeof module !== 'undefined' && module.exports) {
  module.exports = db;
} else {
  window.db = db;
}
