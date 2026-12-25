export default [
  {
    id: "intro",
    section: "Your experience",
    title: "Tell me about yourself.",
    answer:
      "I’m Musaddik Khan from Pune. I studied computer applications at Government College of Engineering, Karad. I worked on Java 17 and Spring Boot APIs during my backend internship at RSquareSoft. I’ve also built a digital library and a multi-currency wallet. I enjoy solving algorithm problems and have solved over 3,000.",
    followUp: "What would you like to work on next?",
    reply:
      "Pick one goal you genuinely want to pursue. For example, explain why the wallet made you curious about reliable payments.",
  },
  {
    id: "intern",
    section: "Your experience",
    title: "What did you improve at RSquareSoft?",
    answer:
      "During my January to June 2026 internship, I replaced string-based mappings with a normalized PostgreSQL table and updated the Hibernate and JPA queries. The relationships became easier to query and maintain.",
    followUp: "How did you measure improvement?",
    reply:
      "Describe a real before-and-after query if you remember one. Without a benchmark, stick to the simpler mapping and explain how you would compare query plans.",
  },
  {
    id: "wallet",
    section: "Your experience",
    title: "Walk me through your e-wallet.",
    answer:
      "I built a backend that supports multiple currencies using external exchange-rate APIs. I split responsibilities into services, used Spring Security and JWT for access control, and used Kafka for asynchronous communication.",
    followUp: "What if the rate provider goes down?",
    reply:
      "One design option is to reject new conversions until a valid rate is available. Explain what you actually implemented before suggesting this improvement.",
    repo: "E-Wallet",
  },
  {
    id: "library",
    section: "Your experience",
    title: "Explain your digital library project.",
    answer:
      "I built REST endpoints for books, authors, students and borrowing. I used JPA with MySQL for storage and search, Redis for frequently read data, and centralized error handling for consistent responses.",
    followUp: "Where would you start a demo?",
    reply:
      "Search for a book, explain the query, then show a request that fails validation. Use actual endpoint names from your code.",
    repo: "Digital-Library",
  },
  {
    id: "refactor",
    section: "Your experience",
    title: "Tell me about a refactoring decision.",
    answer:
      "At RSquareSoft I refactored Java code using SOLID principles and patterns including Strategy and Builder. Strategy separates interchangeable rules. Builder makes constructing a complex object easier to read.",
    followUp: "How do you make this answer specific?",
    reply:
      "Choose a class you actually changed. Describe the old problem, what you moved and how you checked behavior. If you use a hypothetical fee calculation, call it an example.",
  },
  {
    id: "ratings",
    section: "Your experience",
    title: "How do you explain your coding experience?",
    answer:
      "I’ve solved over 3,000 problems across platforms. I reached Guardian on LeetCode with a rating of 2150 and Specialist on Codeforces with 1405.",
    followUp: "What did you learn from a difficult problem?",
    reply:
      "Pick one problem you remember. Walk through a slow solution first, identify repeated work, then explain the data structure that removed it. Finish with the running time.",
  },
  {
    id: "ai-experience",
    section: "Your experience",
    title: "How much Spring AI experience do you have?",
    answer:
      "I’m familiar with embeddings, retrieval and tool calling. My hands-on backend work centers on Spring Boot and databases. One extension I could design is a library assistant that retrieves passages from approved documents and cites them.",
    followUp: "Can you describe a realistic first version?",
    reply:
      "I would start with read-only answers about library rules, record the exact passages used and check whether the assistant declines questions outside those documents. Describe this as a proposal unless you have built it.",
  },
  {
    id: "incident",
    section: "Your experience",
    scenario: true,
    title: "How would you investigate a slow library search after deployment?",
    answer:
      "I would reproduce one slow search, compare timing before and after the release and split the time into controller, cache and database calls. Then I would inspect query counts and plans before deciding what to change.",
    followUp: "What result should you claim in an interview?",
    reply:
      "Only mention measurements you actually recorded. If you have none, describe the test you would run and the improvement you expected.",
  },
];
