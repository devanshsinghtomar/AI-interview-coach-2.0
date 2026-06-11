const app = {
  activeSectionId: "dashboard-section",

  init() {
    this.loadTheme();
    this.setupProfileBadge();
    this.setupRouting();
    this.setupThemeToggle();

    // Start with Dashboard
    this.navigateTo("dashboard-section");
  },

  loadTheme() {
    const savedTheme = window.db.getTheme();
    document.documentElement.setAttribute("data-theme", savedTheme);
    this.updateThemeButtonLabel(savedTheme);
  },

  setupThemeToggle() {
    const toggleBtn = document.getElementById("btn-toggle-theme");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        
        document.documentElement.setAttribute("data-theme", newTheme);
        window.db.setTheme(newTheme);
        this.updateThemeButtonLabel(newTheme);
      });
    }
  },

  updateThemeButtonLabel(theme) {
    const toggleBtn = document.getElementById("btn-toggle-theme");
    if (toggleBtn) {
      toggleBtn.innerHTML = theme === "dark" ? "☀️ <span>Light Mode</span>" : "🌙 <span>Dark Mode</span>";
    }
  },

  setupProfileBadge() {
    const profile = window.db.getProfile();
    const avatar = document.querySelector(".profile-avatar");
    const nameLabel = document.querySelector(".profile-name");
    const titleLabel = document.querySelector(".profile-title");

    if (avatar && profile.name) {
      avatar.textContent = profile.name.charAt(0).toUpperCase();
    }
    if (nameLabel) {
      nameLabel.textContent = profile.name;
    }
    if (titleLabel) {
      titleLabel.textContent = profile.title;
    }
  },

  setupRouting() {
    const menuItems = document.querySelectorAll(".menu-item");
    menuItems.forEach(item => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const target = item.getAttribute("data-target");
        if (target) {
          this.navigateTo(target);
        }
      });
    });
  },

  navigateTo(sectionId) {
    // 1. Update Active Sidebar Link
    const menuItems = document.querySelectorAll(".menu-item");
    menuItems.forEach(item => {
      const target = item.getAttribute("data-target");
      if (target === sectionId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // 2. Hide all sections and show active one
    const sections = document.querySelectorAll(".content-section");
    sections.forEach(sec => {
      if (sec.id === sectionId) {
        sec.classList.add("active");
      } else {
        sec.classList.remove("active");
      }
    });

    // 3. Initialize/Render respective component views
    this.activeSectionId = sectionId;
    this.refreshSectionContent(sectionId);
  },

  refreshSectionContent(sectionId) {
    // Stop any synthesis speaking if user navigates away from interview
    if (sectionId !== "interview-section" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      if (window.interview) {
        window.interview.isInterviewRunning = false;
      }
    }

    switch (sectionId) {
      case "dashboard-section":
        if (window.dashboard) window.dashboard.init();
        break;
      case "interview-section":
        if (window.interview) window.interview.init();
        break;
      case "resume-section":
        if (window.resume) window.resume.init();
        break;
      case "quiz-section":
        if (window.quiz) window.quiz.init();
        break;
      case "tracker-section":
        if (window.tracker) window.tracker.init();
        break;
      default:
        console.warn(`Routing error: component for ${sectionId} not found.`);
    }
  }
};

// Start application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  app.init();
});

// Expose globally
window.app = app;
