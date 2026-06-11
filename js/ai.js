const ai = {
  // Call Gemini API directly
  async callGemini(prompt, systemInstruction = "") {
    const apiKey = window.db.getApiKey();
    if (!apiKey) {
      throw new Error("No Gemini API key configured.");
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    };

    if (systemInstruction) {
      requestBody.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    // Attempt to request JSON formatting if appropriate
    if (prompt.toLowerCase().includes("json") || systemInstruction.toLowerCase().includes("json")) {
      requestBody.generationConfig = {
        responseMimeType: "application/json"
      };
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP ${response.status} Error`);
      }

      const responseData = await response.json();
      const text = responseData.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error("Empty response received from Gemini.");
      }
      return text;
    } catch (e) {
      console.error("Gemini API error:", e);
      throw e;
    }
  },

  // Generates the next question for a mock interview
  async generateNextQuestion(role, interviewType, history, questionIndex) {
    const currentRole = window.mockData.jobRoles.find(r => r.id === role);
    const questionsPool = currentRole?.interviewQuestions[interviewType] || ["Tell me about your experience."];

    // Check if we have an API Key. If not, use local simulation.
    const apiKey = window.db.getApiKey();
    if (!apiKey) {
      return this.simulateNextQuestion(questionsPool, history, questionIndex);
    }

    // Prepare prompt for live API
    const systemPrompt = `You are a professional, polite, and encouraging interviewer hiring for a ${currentRole.title} role.
Your style is conversational, professional, and slightly challenging.
Ask exactly ONE follow-up question or new question based on the user's answers.
Keep your response short (2-3 sentences max) to make it feel like a real conversational interview. Do not output anything else.`;

    const chatHistoryText = history.map(h => `${h.role === 'user' ? 'Candidate' : 'Interviewer'}: ${h.text}`).join("\n");
    const prompt = `Here is our conversation so far:
${chatHistoryText}

(We are currently on question ${questionIndex + 1} of 5).
Based on the candidate's last answer, acknowledge their answer briefly (if they answered) and ask the next relevant question for the ${interviewType} interview.`;

    try {
      return await this.callGemini(prompt, systemPrompt);
    } catch (err) {
      console.warn("Falling back to local simulation due to API error", err);
      return " [SIMULATION FALLBACK] " + this.simulateNextQuestion(questionsPool, history, questionIndex);
    }
  },

  // Local simulated interviewer dialogue
  simulateNextQuestion(pool, history, index) {
    if (index === 0) {
      return pool[0];
    }
    const lastUserResponse = history[history.length - 1]?.text || "";
    const wordCount = lastUserResponse.split(/\s+/).filter(Boolean).length;
    
    let feedback = "";
    if (wordCount < 10) {
      feedback = "That is a very brief summary. Could you tell me more about how you'd execute that? Let's also dive into this: ";
    } else if (wordCount > 100) {
      feedback = "Thank you for the detailed breakdown, that gives me a clear picture of your process. Let's move on: ";
    } else {
      feedback = "Excellent points. Let's shift our focus to this topic: ";
    }

    const nextQ = pool[index % pool.length];
    return `${feedback}${nextQ}`;
  },

  // Generates final evaluation of mock interview
  async evaluateInterview(role, interviewType, history) {
    const currentRole = window.mockData.jobRoles.find(r => r.id === role);
    const apiKey = window.db.getApiKey();

    if (apiKey) {
      const systemPrompt = `You are an expert career coach and technical hiring manager. Analyze the provided interview history for the ${currentRole.title} role (${interviewType} focus) and output a JSON evaluation report.
The output MUST be in exact JSON format matching this schema:
{
  "overallScore": number (0-100),
  "grade": string (e.g. "A", "B+", "C"),
  "communicationScore": number (0-100),
  "technicalScore": number (0-100),
  "strengths": string[], (at least 3 strengths)
  "weaknesses": string[], (at least 3 improvements)
  "detailedFeedback": string (detailed paragraph of review),
  "actionableTips": string[] (3 actionable bullet points for improvement)
}`;

      const chatHistoryText = history.map(h => `${h.role === 'user' ? 'Candidate' : 'Interviewer'}: ${h.text}`).join("\n");
      const prompt = `Analyze this interview transcript:\n${chatHistoryText}\n\nProduce the JSON report. Ensure it is valid JSON only.`;

      try {
        const jsonText = await this.callGemini(prompt, systemPrompt);
        // Strip any markdown code fence if Gemini returned it despite config
        const cleanJson = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanJson);
      } catch (err) {
        console.warn("Falling back to local heuristic evaluation due to API error", err);
      }
    }

    // Local simulation heuristic evaluator
    return this.simulateEvaluation(role, interviewType, history);
  },

  simulateEvaluation(role, type, history) {
    const currentRole = window.mockData.jobRoles.find(r => r.id === role);
    let totalWords = 0;
    let userTurns = 0;

    history.forEach(h => {
      if (h.role === 'user') {
        totalWords += h.text.split(/\s+/).filter(Boolean).length;
        userTurns++;
      }
    });

    const avgWords = userTurns > 0 ? totalWords / userTurns : 0;
    
    // Calculate some mock scoring metrics based on response lengths
    let commScore = 65;
    let techScore = 60;
    
    if (avgWords > 40) {
      commScore += 20;
    } else if (avgWords > 15) {
      commScore += 10;
    }
    
    if (totalWords > 150) {
      techScore += 25;
    } else if (totalWords > 75) {
      techScore += 15;
    }

    commScore = Math.min(commScore, 98);
    techScore = Math.min(techScore, 95);
    const overallScore = Math.round((commScore + techScore) / 2);
    
    let grade = "C";
    if (overallScore >= 90) grade = "A";
    else if (overallScore >= 80) grade = "B+";
    else if (overallScore >= 70) grade = "B";
    else if (overallScore >= 60) grade = "C+";

    // Create custom strengths & weaknesses based on the role
    const strengths = [
      `Demonstrated understanding of core ${currentRole.title} principles.`,
      "Exhibited structure and logical flow in verbal explanations.",
      "Acknowledged constraints and practical trade-offs in response style."
    ];

    const weaknesses = [
      "Could elaborate further on real-world implementations rather than theory.",
      "Should focus on using structured frameworks (like the STAR method) for behavioral questions.",
      "Brief responses in some areas missed the chance to demonstrate deeper technical depth."
    ];

    const actionableTips = [
      "Apply the STAR method (Situation, Task, Action, Result) when answering behavioral questions.",
      `Brush up on key keywords: ${currentRole.keywords.slice(0, 5).join(", ")}.`,
      "Engage in mock practices regularly to build confidence and reduce verbal pauses."
    ];

    return {
      overallScore,
      grade,
      communicationScore: commScore,
      technicalScore: techScore,
      strengths,
      weaknesses,
      detailedFeedback: `The candidate demonstrated reasonable preparedness for a ${currentRole.title} position, showing strong understanding of core expectations. Communication was steady, though structured frameworks could raise the overall professionalism of response formats. Key conceptual areas were touched upon correctly, showing a good baseline.`,
      actionableTips
    };
  },

  // Analyze Resume against job role keywords
  async analyzeResume(role, resumeText) {
    const currentRole = window.mockData.jobRoles.find(r => r.id === role);
    const apiKey = window.db.getApiKey();

    if (apiKey) {
      const systemPrompt = `You are a certified professional resume writer and ATS specialist. Analyze the resume text against the requirements of a ${currentRole.title} role and output a JSON evaluation report.
The output MUST be in exact JSON format matching this schema:
{
  "score": number (0-100),
  "formattingScore": number (0-100),
  "keywordMatchScore": number (0-100),
  "contentQualityScore": number (0-100),
  "matchedKeywords": string[],
  "missingKeywords": string[],
  "formattingIssues": string[],
  "strengths": string[],
  "improvementPoints": string[]
}`;

      const prompt = `Target Job Role: ${currentRole.title}
Key Job Keywords: ${currentRole.keywords.join(", ")}

Resume Text:
${resumeText}

Produce the JSON report. Ensure it is valid JSON only.`;

      try {
        const jsonText = await this.callGemini(prompt, systemPrompt);
        const cleanJson = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanJson);
      } catch (err) {
        console.warn("Falling back to local heuristic resume checker due to API error", err);
      }
    }

    // Local simulation resume checker
    return this.simulateResumeAnalysis(currentRole, resumeText);
  },

  simulateResumeAnalysis(roleData, resumeText) {
    const textLower = resumeText.toLowerCase();
    
    // Check keyword matching
    const matched = [];
    const missing = [];
    roleData.keywords.forEach(kw => {
      if (textLower.includes(kw.toLowerCase())) {
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const keywordMatchScore = Math.round((matched.length / roleData.keywords.length) * 100);

    // Heuristics for formatting
    const formattingIssues = [];
    if (!textLower.includes("@") && !textLower.includes("email")) {
      formattingIssues.push("Missing contact email address.");
    }
    if (!textLower.includes("phone") && !/\+?\d[\d -]{8,12}/.test(resumeText)) {
      formattingIssues.push("Missing phone number.");
    }
    if (resumeText.length < 300) {
      formattingIssues.push("Resume text length is exceptionally short (possible incomplete document).");
    }
    if (!textLower.includes("education") && !textLower.includes("degree")) {
      formattingIssues.push("Missing clear Education section.");
    }
    if (!textLower.includes("experience") && !textLower.includes("history")) {
      formattingIssues.push("Missing clear Work Experience section.");
    }

    const formattingScore = Math.max(100 - (formattingIssues.length * 15), 40);

    // Action verbs check
    const actionVerbs = ["managed", "designed", "engineered", "led", "developed", "built", "implemented", "optimized", "increased", "decreased", "coordinated", "collaborated"];
    const foundVerbs = actionVerbs.filter(verb => textLower.includes(verb));
    const contentQualityScore = Math.min(50 + (foundVerbs.length * 5) + (resumeText.length > 800 ? 15 : 0), 100);

    const score = Math.round((keywordMatchScore * 0.4) + (formattingScore * 0.3) + (contentQualityScore * 0.3));

    const strengths = [];
    if (keywordMatchScore > 50) strengths.push("Strong keyword alignment with the target role.");
    if (foundVerbs.length > 5) strengths.push("Uses impactful action verbs to describe accomplishments.");
    if (formattingIssues.length === 0) strengths.push("Excellent structural layout with all crucial contact and work sections present.");
    if (strengths.length === 0) strengths.push("Basic resume framework is set up.");

    const improvementPoints = [];
    if (missing.length > 0) {
      improvementPoints.push(`Integrate missing industry keywords: ${missing.slice(0, 3).join(", ")}.`);
    }
    if (formattingIssues.length > 0) {
      improvementPoints.push(...formattingIssues);
    }
    if (foundVerbs.length < 4) {
      improvementPoints.push("Incorporate stronger action verbs (e.g. Optimized, Developed, Pioneered) at the start of bullet points.");
    }
    if (resumeText.length > 0 && !/\b\d+%\b|\b\$\b|\bmillion\b|\bthousand\b/i.test(resumeText)) {
      improvementPoints.push("Quantify achievements (e.g., 'improved page load times by 40%', 'managed a team of 4 dev interns').");
    }

    return {
      score,
      formattingScore,
      keywordMatchScore,
      contentQualityScore,
      matchedKeywords: matched,
      missingKeywords: missing,
      formattingIssues,
      strengths,
      improvementPoints
    };
  }
};

// Expose ai globally or export depending on context
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ai;
} else {
  window.ai = ai;
}
