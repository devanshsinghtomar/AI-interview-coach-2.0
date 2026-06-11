const mockData = {
  jobRoles: [
    {
      id: "software-engineer",
      title: "Software Engineer",
      icon: "💻",
      description: "Develops applications, designs algorithms, systems architecture, and manages deployments.",
      keywords: ["javascript", "typescript", "python", "react", "node.js", "sql", "algorithms", "data structures", "git", "system design", "rest api", "docker", "aws", "ci/cd", "microservices"],
      quiz: [
        {
          question: "Which of the following is NOT a fundamental concept of Object-Oriented Programming (OOP)?",
          options: ["Encapsulation", "Inheritance", "Compilation", "Polymorphism"],
          answer: 2,
          explanation: "The four pillars of OOP are Encapsulation, Inheritance, Polymorphism, and Abstraction. Compilation is a build process, not an OOP concept."
        },
        {
          question: "What is the time complexity of searching in a balanced Binary Search Tree (BST)?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
          answer: 1,
          explanation: "In a balanced BST, each comparison discards half of the remaining elements, yielding a time complexity of O(log n)."
        },
        {
          question: "What does the 'S' in SOLID principles stand for?",
          options: ["Single Responsibility Principle", "System Design Principle", "State Management Principle", "Static Typing Principle"],
          answer: 0,
          explanation: "SOLID stands for: Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion."
        },
        {
          question: "Which HTTP status code represents a client-side unauthorized request?",
          options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
          answer: 1,
          explanation: "401 Unauthorized indicates that the request requires user authentication. 403 Forbidden means the server understands but refuses to authorize."
        },
        {
          question: "What is the primary purpose of a database index?",
          options: ["To encrypt database tables", "To enforce data integrity constraints", "To speed up data retrieval operations", "To automatically compress table data"],
          answer: 2,
          explanation: "Database indexes are data structures that improve the speed of data retrieval operations on a table at the cost of additional writes and storage."
        }
      ],
      interviewQuestions: {
        technical: [
          "Explain the difference between synchronous and asynchronous execution. How does the event loop handle async tasks in JavaScript?",
          "How do you design a database schema for a high-concurrency system? What strategies would you use to scale reads?",
          "What is the difference between SQL and NoSQL databases, and when would you choose one over the other?"
        ],
        behavioral: [
          "Tell me about a time when you had to work with a difficult stakeholder or team member. How did you resolve the situation?",
          "Describe a situation where you made a mistake at work. How did you handle it and what did you learn?",
          "How do you prioritize tasks and meet tight deadlines when working on multiple projects?"
        ],
        systemDesign: [
          "Design a URL shortening service like Bit.ly. What components are needed, and how do you handle scaling and redirection?",
          "How would you design a real-time notification system that supports millions of active users?",
          "Design a system to stream video content to users globally with low latency."
        ]
      }
    },
    {
      id: "product-manager",
      title: "Product Manager",
      icon: "🎨",
      description: "Defines product vision, gathers requirements, aligns stakeholders, and drives roadmap execution.",
      keywords: ["roadmap", "agile", "scrum", "user stories", "kpis", "product discovery", "wireframes", "market research", "a/b testing", "data-driven", "jira", "sql", "analytics", "okrs"],
      quiz: [
        {
          question: "What does 'MVP' stand for in product management?",
          options: ["Most Valuable Product", "Minimum Viable Product", "Maximum Valued Prototype", "Market Viable Process"],
          answer: 1,
          explanation: "Minimum Viable Product (MVP) is a version of a product with just enough features to be usable by early customers who can then provide feedback."
        },
        {
          question: "What is the primary purpose of an A/B test?",
          options: ["To test the speed of two servers", "To compare two versions of a webpage/feature to see which performs better", "To divide engineering tasks into A and B cohorts", "To write automated UI integration tests"],
          answer: 1,
          explanation: "An A/B test compares a baseline control (A) against a variation (B) to determine which version produces a statistically significant improvement in a key metric."
        },
        {
          question: "Which prioritization framework focuses on Value vs. Effort?",
          options: ["RICE", "MoSCoW", "Kano Model", "Eisenhower Matrix"],
          answer: 0,
          explanation: "RICE stands for Reach, Impact, Confidence, and Effort. It directly balances value-related metrics against effort to calculate a priority score."
        },
        {
          question: "What are OKRs?",
          options: ["Operations and Key Records", "Objectives and Key Results", "Organization Key Resources", "Outcome-driven Key Requirements"],
          answer: 1,
          explanation: "Objectives and Key Results (OKRs) is a collaborative goal-setting framework used by teams and organizations to define measurable goals and track their outcomes."
        },
        {
          question: "In Agile methodology, what is a 'user story'?",
          options: ["A legal contract detailing customer requirements", "A bug report submitted by an end user", "An informal, general explanation of a software feature written from the perspective of the end user", "A marketing description of the product success"],
          answer: 2,
          explanation: "A user story is a tool used in Agile software development to capture a description of a software feature from an end-user perspective, often in the format: 'As a [role], I want [action] so that [benefit].'"
        }
      ],
      interviewQuestions: {
        technical: [
          "How would you design an analytics dashboard for a subscription-based mobile application? What key metrics would you track?",
          "Explain the technical challenges of migrating a product database from an on-premise system to a cloud server, and how you would coordinate it as a PM.",
          "How do you evaluate whether to build a feature in-house or integrate a third-party API?"
        ],
        behavioral: [
          "Tell me about a time you had to say 'no' to an important customer request. How did you communicate this decision?",
          "Describe a product launch that failed. What went wrong, and how did you pivot or apply those learnings to future projects?",
          "How do you handle disagreement between engineering leads and design leads on product direction?"
        ],
        systemDesign: [
          "How would you improve the search experience on Amazon to increase conversion rate?",
          "Design a ride-sharing service for kids. What safety features and user flows would you design, and how would you prioritize them?",
          "Design a dashboard for smart city municipal waste management."
        ]
      }
    },
    {
      id: "data-analyst",
      title: "Data Analyst",
      icon: "📊",
      description: "Translates numbers into business insights. Performs statistical modeling, dashboard building, and query writing.",
      keywords: ["sql", "python", "r", "tableau", "power bi", "excel", "statistics", "data cleaning", "etl", "pandas", "data visualization", "a/b testing", "probability", "regression"],
      quiz: [
        {
          question: "Which SQL clause is used to filter records after an aggregation has occurred?",
          options: ["WHERE", "HAVING", "GROUP BY", "ORDER BY"],
          answer: 1,
          explanation: "HAVING is used to filter query results based on aggregate functions. WHERE is applied before aggregation."
        },
        {
          question: "What is the difference between a left join and an inner join?",
          options: [
            "Inner join returns only matching rows; Left join returns all rows from the left table plus matching rows from the right.",
            "Left join returns only matching rows; Inner join returns all rows from the left table.",
            "Inner join returns all rows from both tables; Left join returns only matching rows.",
            "There is no difference in modern database systems."
          ],
          answer: 0,
          explanation: "An INNER JOIN matches records present in both tables. A LEFT JOIN (or LEFT OUTER JOIN) fetches all records from the left table, and the matched records from the right table. Non-matching right columns result in NULL."
        },
        {
          question: "In statistics, what is the 'p-value'?",
          options: [
            "The probability of the null hypothesis being true.",
            "The percentage of data points above the mean.",
            "The probability of obtaining results at least as extreme as the observed results, assuming the null hypothesis is correct.",
            "A standard parameter used to measure database latency."
          ],
          answer: 2,
          explanation: "A p-value is the probability, under the null hypothesis, of obtaining a test statistic value at least as extreme as the one observed. A low p-value (typically <= 0.05) indicates strong evidence against the null hypothesis."
        },
        {
          question: "Which Python library is most commonly used for high-performance data manipulation and analysis?",
          options: ["Matplotlib", "Pandas", "Scikit-Learn", "Requests"],
          answer: 1,
          explanation: "Pandas provides data structures like DataFrames and operations for manipulating numerical tables and time series."
        },
        {
          question: "What is a 'null value' in a database table?",
          options: ["A value equal to zero", "A value equal to an empty string", "A marker indicating that a data value does not exist in the database", "An error flag indicating database corruption"],
          answer: 2,
          explanation: "NULL is a special marker used in SQL to indicate that a data value does not exist in the database (i.e. missing or unknown data)."
        }
      ],
      interviewQuestions: {
        technical: [
          "Write an SQL query to find the second highest salary from an Employee table without using the LIMIT clause.",
          "Describe how you would handle missing values and outliers in a dataset before performing analysis.",
          "What is the difference between correlation and causation? Can you give an example of how confusing the two could lead to a bad business decision?"
        ],
        behavioral: [
          "Describe a time when you presented data insights that contradicted what the executive team expected. How did you handle the presentation?",
          "Tell me about a complex analysis project you completed. How did you ensure your insights were understandable to non-technical stakeholders?",
          "How do you handle requests for immediate reports when you are already in the middle of a high-priority analysis project?"
        ],
        systemDesign: [
          "How would you design a data pipeline to collect, clean, and visualize weekly sales metrics from 500 retail stores?",
          "Design a metrics tracking system for an e-commerce checkout page to identify where users are dropping off.",
          "Design a reporting system that monitors API latency and alerts engineers if errors cross a threshold."
        ]
      }
    },
    {
      id: "ux-designer",
      title: "UI/UX Designer",
      icon: "🎨",
      description: "Creates user-centered designs, prototypes, wireframes, user journeys, and conducts usability testing.",
      keywords: ["figma", "wireframes", "prototyping", "user research", "usability testing", "information architecture", "typography", "color theory", "interaction design", "adobe xd", "design systems", "personas"],
      quiz: [
        {
          question: "What is the primary goal of User-Centered Design?",
          options: [
            "To design websites that load as fast as possible",
            "To create products that focus heavily on the users' needs, preferences, and feedback at every stage",
            "To design interfaces that use the maximum amount of screen space",
            "To write clean CSS styles that avoid frameworks"
          ],
          answer: 1,
          explanation: "User-Centered Design (UCD) is an iterative design process in which designers focus on users and their needs in each phase of the design process."
        },
        {
          question: "What does the term 'Information Architecture' (IA) refer to?",
          options: [
            "The physical server hardware supporting the database",
            "The structure and organization of content in a system, website, or app to help users find information easily",
            "The programming code that defines database relationships",
            "The styling rules for fonts and colors"
          ],
          answer: 1,
          explanation: "Information Architecture (IA) is the structural design of shared information environments. It involves organizing websites, intranets, online communities, and software to support usability and findability."
        },
        {
          question: "What is 'Fitts's Law' in UI design?",
          options: [
            "Users spend most of their time on other websites, so your site should work similarly",
            "The time to acquire a target is a function of the distance to and size of the target",
            "Visual elements that are close together are perceived as a single group",
            "Designs must use no more than three primary colors"
          ],
          answer: 1,
          explanation: "Fitts's Law predicts that the time required to rapidly move to a target area is a function of the ratio between the distance to the target and the width of the target. Larger, closer buttons are easier to click."
        },
        {
          question: "In UI design, what is 'contrast ratio' important for?",
          options: ["Accessibility and readability", "Server response optimization", "SEO indexing speed", "Reducing image file sizes"],
          answer: 0,
          explanation: "Contrast ratio measures the difference in luminance between foreground and background colors. Adequate contrast is critical for readability and web accessibility compliance (WCAG)."
        },
        {
          question: "What is the purpose of creating user personas?",
          options: [
            "To write bios for the development team",
            "To represent fictional characters that embody the key traits, goals, and behaviors of your target users",
            "To create user accounts in a test database",
            "To generate profiles for marketing advertisements"
          ],
          answer: 1,
          explanation: "User personas are semi-fictional representations of your ideal customers based on data and research. They help designers empathize with and design specifically for target users."
        }
      ],
      interviewQuestions: {
        technical: [
          "How do you determine which design patterns are most appropriate for a complex checkout flow?",
          "Explain how you design for accessibility (WCAG compliance). What criteria do you check in your design assets?",
          "How do you conduct usability testing for a high-fidelity prototype, and how do you analyze the results?"
        ],
        behavioral: [
          "Describe a time when usability test results completely disproved a design concept you were confident about. How did you react and redesign?",
          "How do you handle feedback from product managers or engineers who disagree with your design decisions due to technical constraints?",
          "Tell me about a time you had to design under extreme constraints. What trade-offs did you make and what was the outcome?"
        ],
        systemDesign: [
          "Design the user onboarding experience for a mobile banking application targeted at senior citizens.",
          "Design a collaborative workspace dashboard for remote designers. How would you organize the canvas, comment threads, and version history?",
          "Redesign the landing and discovery page of a library catalog system to make book finding interactive."
        ]
      }
    }
  ]
};

// Expose mockData globally or export depending on context
if (typeof module !== 'undefined' && module.exports) {
  module.exports = mockData;
} else {
  window.mockData = mockData;
}
