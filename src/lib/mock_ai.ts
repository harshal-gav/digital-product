import {
  NewProductInput,
  ProductOutline,
  GeneratedSectionOutput,
  ReviewPassOutput,
  SellerAssetData,
} from "./types";

/**
 * High-quality, domain-realistic Mock AI Engine for KitForge.
 * Allows complete offline end-to-end execution, rapid testing, and zero-cost local runs.
 */

export function generateMockOutline(input: NewProductInput): ProductOutline {
  const { type, targetRole, experienceLevel, practiceQuestionsCount, studyPlanDays, targetBranch, graduationYear } = input;
  const qCount = practiceQuestionsCount || 50;
  const sPlanDays = studyPlanDays || "14";

  if (type === "INTERVIEW_PREP") {
    return {
      title: `${targetRole} Comprehensive Interview Preparation Master Kit (${experienceLevel})`,
      overview: `A complete, end-to-end preparation kit engineered for ${targetRole} candidates with ${experienceLevel} experience. Includes round-by-round interview breakdown, ${qCount} practice questions categorized by difficulty, battle-tested STAR behavioural frameworks, a ${sPlanDays}-day sprint roadmap, and a quick revision sheet.`,
      sections: [
        {
          key: "role_overview",
          title: "1. Role Overview & Interview Architecture",
          description: "Target competencies, interview stage breakdowns, evaluation rubric, and recruiter screening criteria.",
          isCode: false,
        },
        {
          key: "core_technical_questions",
          title: "2. Core Technical Practice Questions",
          description: `Detailed technical questions covering core domain knowledge, system architecture, and trade-offs (${Math.round(qCount * 0.4)} questions).`,
          isCode: true,
          estimatedItemsCount: Math.round(qCount * 0.4),
        },
        {
          key: "coding_problem_solving",
          title: "3. Coding, Problem Solving & Algorithms",
          description: `Hands-on coding challenges, data structures, edge cases, and time/space complexity analysis (${Math.round(qCount * 0.35)} questions).`,
          isCode: true,
          estimatedItemsCount: Math.round(qCount * 0.35),
        },
        {
          key: "domain_scenarios",
          title: "4. Practical Scenarios & System Design",
          description: `Real-world scenario discussions, debugging scenarios, and architecture trade-offs (${Math.round(qCount * 0.25)} questions).`,
          isCode: true,
          estimatedItemsCount: Math.round(qCount * 0.25),
        },
        {
          key: "star_behavioural_frameworks",
          title: "5. HR & Behavioural Questions (STAR Frameworks)",
          description: "10 high-stakes leadership and behavioral questions with structured Situation-Task-Action-Result templates.",
          isCode: false,
          estimatedItemsCount: 10,
        },
        {
          key: "study_plan",
          title: `6. ${sPlanDays}-Day Targeted Study Plan & Cheat Sheet`,
          description: `Day-by-day study schedule and a one-page revision cheat sheet for the final 24 hours before the interview.`,
          isCode: false,
        },
      ],
    };
  }

  if (type === "RESUME_KIT") {
    return {
      title: `${targetRole} ATS Resume & Outreach Power Kit (${experienceLevel})`,
      overview: `A modern, ATS-proof career toolkit for ${targetRole}s. Features 3 single-column ATS templates, 2 fictional sample resumes with benchmark metrics, 3 tailored cover letters, 5 LinkedIn/cold email outreach scripts, 30 high-impact bullet formulas, and a pre-submission checklist.`,
      sections: [
        {
          key: "ats_resume_templates",
          title: "1. ATS Resume Templates & Architecture",
          description: "3 clean, single-column ATS templates with standard heading taxonomy, zero tables/graphics, and high parse rates.",
          isCode: false,
        },
        {
          key: "sample_resumes",
          title: "2. Benchmark Sample Resumes (Fictional Candidates)",
          description: "2 end-to-end sample resumes for fictional candidates showcasing optimal layout and quantified impact bullets.",
          isCode: false,
        },
        {
          key: "bullet_formulas",
          title: "3. 30 High-Impact Metric-Driven Bullet Formulas",
          description: "Action Verb + Task + Tool + [metric] formulas customized for the target role.",
          isCode: false,
        },
        {
          key: "keyword_inventory",
          title: "4. Role-Wise Keyword & Skill Inventory",
          description: "Hard skills, soft skills, tools, and industry keywords indexed for ATS search algorithms.",
          isCode: false,
        },
        {
          key: "outreach_templates",
          title: "5. Cover Letters & High-Conversion Outreach Scripts",
          description: "3 tailored cover letter templates and 5 cold email/LinkedIn DM scripts for founders, hiring managers, and recruiters.",
          isCode: false,
        },
        {
          key: "resume_checklist",
          title: "6. Final ATS Pre-Submission Checklist",
          description: "Rigorous 20-point audit checklist covering formatting, typography, verb tense, and ATS readability.",
          isCode: false,
        },
      ],
    };
  }

  // PLACEMENT_GUIDE
  return {
    title: `Campus to Corporate: Complete ${targetRole} Placement Guide (${targetBranch || "Tech"}, Batch ${graduationYear || "2026"})`,
    overview: `An exhaustive roadmap tailored for ${targetBranch || "Engineering"} students aiming for ${targetRole} campus placements and off-campus drives. Includes skills self-assessment, week-by-week prep roadmap, aptitude, coding, communication modules, project ideas, and application tracker.`,
    sections: [
      {
        key: "skills_assessment",
        title: "1. Skills Self-Assessment & Benchmark Matrix",
        description: "Diagnostic rubric to evaluate current proficiency across fundamentals, DSA, core subjects, and communication.",
        isCode: false,
      },
      {
        key: "preparation_roadmap",
        title: "2. 12-Week Strategic Placement Roadmap",
        description: "Phase-wise study breakdown: Foundation (Weeks 1-4), Advanced Prep (Weeks 5-8), and Mock Sprints (Weeks 9-12).",
        isCode: false,
      },
      {
        key: "aptitude_reasoning",
        title: "3. Campus Aptitude, Logical & Verbal Guide",
        description: "High-frequency topics, formula sheets, shortcut methods, and common campus test patterns.",
        isCode: false,
      },
      {
        key: "coding_domain_prep",
        title: "4. Coding & Core Subject Deep Dive",
        description: "High-frequency data structures, algorithms, DBMS, OS, Networks, and system concepts asked in placement tests.",
        isCode: true,
      },
      {
        key: "project_portfolio_ideas",
        title: "5. Resume-Ready Project Ideas & Architecture",
        description: "3 capstone project blueprints with architecture diagrams, tech stacks, and quantified bullet formulations.",
        isCode: true,
      },
      {
        key: "interview_communication_tracker",
        title: "6. GD, HR Interview Prep & Application Tracker Guide",
        description: "Group discussion frameworks, frequently asked HR questions, email etiquette, and instructions for the Excel tracker.",
        isCode: false,
      },
    ],
  };
}

export function generateMockSectionContent(
  sectionKey: string,
  sectionTitle: string,
  input: NewProductInput
): GeneratedSectionOutput {
  const { targetRole, experienceLevel, skills, brandName: _brandName } = input;

  if (sectionKey === "role_overview") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## 1. Role Context & Industry Demand
The **${targetRole}** role requires a strong blend of foundational technical proficiency, systematic problem decomposition, and cross-functional communication. Candidates at the **${experienceLevel}** level are evaluated primarily on engineering rigor, clean code habits, and ownership.

### Typical Interview Architecture
1. **Recruiter Screening (20-30 mins)**: Career trajectory, motivation, salary alignment, and basic technical fit check.
2. **Technical Screening / Online Assessment (60 mins)**: Core data structures, algorithmic challenges, and domain fundamentals.
3. **Deep Dive Technical Round (60 mins)**: Real-time architecture analysis, live coding, debugging, and system trade-offs.
4. **Hiring Manager & Scenario Round (45-60 mins)**: Project retrospective, technical trade-offs, past failures, and prioritization.
5. **HR & Cultural Fit Round (30-45 mins)**: Behavioral STAR scenarios, workplace values, collaboration, and career goals.

> **Evaluation Benchmark**:
> - **Technical Depth**: 40%
> - **Problem Solving & Clarity**: 30%
> - **Communication & Structuring**: 20%
> - **Culture & Adaptability**: 10%
`,
    };
  }

  if (sectionKey === "core_technical_questions" || sectionKey === "coding_problem_solving" || sectionKey === "domain_scenarios") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: true,
      contentMarkdown: `# ${sectionTitle}

> *Note: These are curated practice questions designed to simulate typical interview rounds for a ${targetRole} (${experienceLevel}). They are not leaked questions.*

### Practice Question 1: Optimizing High-Throughput Request Handling
**Category**: Core Technical | **Difficulty**: Medium | **Skills**: ${skills}

#### Question
How would you design a rate limiter or throttling mechanism to protect downstream microservices from traffic spikes without introducing high latency?

#### Recommended Answer
A distributed rate limiter can be implemented using the **Token Bucket** or **Sliding Window Log** algorithm backed by an in-memory cache such as Redis.

Key architectural steps:
1. Identify request identity (User ID or IP address).
2. Fetch the sliding window counter from Redis using an atomic pipeline or Lua script.
3. If requests within current timestamp - window size exceed the limit, reject immediately with HTTP \`429 Too Many Requests\`.
4. Otherwise, increment counter, set TTL, and route the request to the upstream service.

\`\`\`typescript
// Reference implementation pattern
export async function checkRateLimit(userId: string, limit: number, windowSecs: number): Promise<boolean> {
  const currentTimestamp = Date.now();
  const windowStart = currentTimestamp - (windowSecs * 1000);
  
  // Lua script executes atomically in Redis:
  // ZREMRANGEBYSCORE key 0 windowStart
  // ZCARD key -> if < limit, ZADD key currentTimestamp currentTimestamp, return true, else false
  return true; // Token granted
}
\`\`\`

#### Common Mistakes to Avoid
- Storing rate limits in application local memory in a multi-instance autoscaling cluster (causes inconsistent throttling).
- Failing to return \`Retry-After\` headers to assist well-behaved clients.

#### Interviewer Follow-Up
> *"What happens if the centralized cache cluster experiences a partition or network failure?"*
> **Answer**: Gracefully degrade to local in-memory token buckets with a lower conservative threshold to protect the system.

---

### Practice Question 2: Memory Leak Detection and State Management
**Category**: Diagnostics & Performance | **Difficulty**: Hard | **Skills**: ${skills}

#### Question
Describe your step-by-step approach when diagnosing an application memory leak in production.

#### Recommended Answer
1. **Metrics Observation**: Check memory slope over time. A steady diagonal increase that does not drop after garbage collection confirms a leak.
2. **Heap Snapshot Capture**: Trigger heap snapshots at intervals (e.g., at 50% and 80% memory utilization) via profiling tooling.
3. **Comparison Analysis**: Compare retaining paths in Chrome DevTools or memory analyzers. Look for detached DOM nodes, uncleaned event listeners, or growing global arrays.
4. **Fix & Validation**: Isolate the retention path, remove lingering references, and verify using automated load testing scripts.

#### Common Mistakes
- Merely increasing container memory limits rather than diagnosing the underlying leak.
- Neglecting to clean up event listeners, timers (\`setInterval\`), or long-lived subscriptions.

#### Interviewer Follow-Up
> *"How do you automate memory regression checks in CI/CD?"*
> **Answer**: Run automated integration test suites with performance benchmarks and monitor max heap growth.
`,
    };
  }

  if (sectionKey === "star_behavioural_frameworks") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

Every behavioural answer should follow the **STAR Framework**:
- **Situation**: Context, scale, and constraints (15% of time)
- **Task**: The specific problem or objective you owned (15% of time)
- **Action**: Concrete technical or interpersonal steps YOU took (50% of time)
- **Result**: Quantified impact, learnings, and aftermath (20% of time)

---

### Framework 1: Handling a High-Severity Production Outage
**Theme**: Ownership & Crisis Management

- **Situation**: During a peak sales window, a critical service started dropping [metric] requests due to an unhandled upstream connection timeout.
- **Task**: As the on-call engineer, I was responsible for identifying the root cause, restoring stability, and communicating status to stakeholders.
- **Action**: 
  1. Implemented immediate rollback of the last release to return to a known stable state within [duration] minutes.
  2. Analyzed logs and identified a database connection pool exhaustion caused by a long-running reporting query.
  3. Added circuit breakers and isolated analytical queries to read-replicas.
- **Result**: Restored full service availability in [duration] minutes. Drafted a blameless post-mortem that prevented recurrence across all microservices.

---

### Framework 2: Navigating Disagreements on Technical Architecture
**Theme**: Collaboration & Technical Persuasion

- **Situation**: During sprint planning for a new module, team members disagreed between building a custom microservice vs extending an existing service.
- **Task**: Ensure the decision aligned with scalability goals without blowing our delivery deadline of [duration] weeks.
- **Action**: 
  1. Structured a comparison matrix evaluating maintenance cost, developer velocity, and infrastructure spend.
  2. Built a rapid prototype over 2 days to test latency and complexity.
  3. Presented findings collaboratively in a team whiteboard session.
- **Result**: The team unanimously agreed on the pragmatic solution, delivering the feature on schedule with zero post-launch regressions.
`,
    };
  }

  if (sectionKey === "study_plan") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## Strategic Preparation Plan for ${targetRole}

### Sprint Schedule
| Phase | Focus Areas | Key Deliverables & Targets |
| :--- | :--- | :--- |
| **Day 1 - 3** | Foundations & Diagnostics | Review core data structures, algorithms, and complete 10 fundamental practice problems. |
| **Day 4 - 7** | Core Domain Deep Dive | Tackle 15 intermediate ${skills} questions. Review system architecture patterns. |
| **Day 8 - 11** | Behavioral & STAR Sprints | Draft and rehearse 10 STAR stories covering conflict, leadership, and technical failures. |
| **Day 12 - 13** | Full Mock Interviews | Conduct 2 timed mock rounds with peer or mentor. Identify gaps and review edge cases. |
| **Day 14** | Revision Sheet & Mental Prep | Re-read the one-page cheat sheet, test environment check, and rest. |

---

## The 24-Hour Final Revision Sheet
- **Mental Framework**: Always clarify requirements before offering solutions. Think aloud.
- **Communication Anchor**: State your assumptions clearly: *"I'm assuming data fits in memory; if not, we can use external sorting."*
- **Common Pitfall**: Rushing into code before establishing edge cases (null inputs, empty arrays, large integers).
- **Questions to Ask the Interviewer**:
  1. *"What does a typical day-to-day look like for an engineer in this team?"*
  2. *"What are the biggest technical hurdles the engineering team is tackling this quarter?"*
`,
    };
  }

  // Resume Kit sections
  if (sectionKey === "ats_resume_templates") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## ATS Engineering Guidelines
Applicant Tracking Systems (ATS) scan resumes for plain text, standard headings, and chronological structure. Complex multi-column layouts, graphics, tables, or floating text boxes frequently cause parsers to discard critical qualifications.

### Template 1: Classic Single-Column Technical (Recommended for All Levels)
\`\`\`text
[FULL NAME]
[City, State, India] | [+91 XXXXXXXXXX] | [email@domain.com] | [linkedin.com/in/username] | [github.com/username]

SUMMARY
Results-oriented ${targetRole} with experience in ${skills}. Proven track record of delivering scalable solutions, optimizing system performance by [X%], and leading engineering initiatives.

CORE TECHNICAL SKILLS
- Languages & Frameworks: ${skills}
- Developer Tools & Cloud: Git, Docker, CI/CD, AWS/GCP
- Methodologies: Agile/Scrum, Test-Driven Development, System Design

PROFESSIONAL EXPERIENCE
[Company Name] | [Location]
[Target Role / Current Title] | [Month Year] – Present
- Architected and deployed [project_name] using [tech_stack], reducing response latency by [metric]%.
- Spearheaded optimization of database queries, lowering memory consumption by [X%] across [number] microservices.
- Collaborated with a cross-functional team of [team_size] engineers to ship features [duration] ahead of schedule.

EDUCATION
[Degree Name] in Computer Science / Engineering | [Year]
[University / College Name], [Location] - CGPA: [metric] / 10.0
\`\`\`
`,
    };
  }

  if (sectionKey === "sample_resumes") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

> **IMPORTANT**: The candidates below are entirely FICTIONAL benchmark personas designed to demonstrate optimal content structure and metric placement.

---

### SAMPLE CANDIDATE 1: Rohan Sharma (Fictional Mid-Level ${targetRole})
**Contact**: Bengaluru, Karnataka | rohan.sharma.sample@example.com | linkedin.com/in/rohan-sharma-sample

#### Summary
Software Engineer with 2+ years of experience in ${skills}. Specialized in developing high-throughput web applications and scalable microservices. Reduced deployment cycle times by 40% through automated CI/CD pipelines.

#### Experience
**Apex Technologies India** | Bengaluru, India  
*Software Engineer* | July 2022 – Present
- Engineered high-traffic payment processing service using ${skills}, handling 1.5M+ daily transactions with 99.98% uptime.
- Refactored legacy monolithic backend into event-driven services, cutting p95 response latency from 450ms to 120ms.
- Authored 120+ unit and integration tests, raising overall codebase test coverage from 62% to 91%.

#### Education
B.Tech in Computer Science & Engineering | 2018 - 2022  
National Institute of Technology, Karnataka - CGPA: 8.7 / 10.0

---

### SAMPLE CANDIDATE 2: Priya Deshmukh (Fictional Entry-Level ${targetRole})
**Contact**: Pune, Maharashtra | priya.deshmukh.sample@example.com | github.com/priya-deshmukh-sample

#### Summary
Recent Computer Engineering graduate with strong foundations in ${skills}, algorithms, and cloud deployments. Built and launched 3 open-source web applications with over 2,000 active monthly users.

#### Key Projects
**CloudScale Analytics Platform** | React, Node.js, PostgreSQL
- Built interactive dashboard visualizing real-time metrics for 10,000+ simulated IoT sensors.
- Implemented JWT-based authentication and role-based access control (RBAC) ensuring secure API endpoints.
`,
    };
  }

  if (sectionKey === "bullet_formulas") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

Use the formula: **[Strong Action Verb] + [Specific Task / Feature] + [Tools / Tech Stack] + [Quantified Impact / Metric]**

### 10 Performance & Optimization Formulas
1. Refactored [feature] using [tech_stack], reducing API response latency by [metric]% across [number] endpoints.
2. Optimized database indexing and caching strategy with [tool], decreasing query execution time from [duration] to [duration].
3. Automated continuous deployment pipeline with [tool], slashing release cycle duration by [metric]%.
4. Implemented distributed rate-limiting on [service], eliminating server outages during [metric]% traffic surges.
5. Minimized frontend bundle size by [X%] through code-splitting and tree-shaking in [tool].

### 10 Architecture & Development Formulas
6. Architected and launched [project_name] using [tech_stack], supporting [number] concurrent active users.
7. Designed RESTful and GraphQL APIs consumed by [number] web and mobile client applications.
8. Integrated third-party payment gateway with [tool], processing [amount] in monthly transactions.
9. Migrated legacy infrastructure to containerized [tool] cluster, lowering hosting costs by [X]%.
10. Engineered real-time notification engine utilizing WebSockets, delivering alerts under [duration]ms.

### 10 Collaboration & Quality Formulas
11. Led code review sessions for a team of [team_size] developers, reducing production bug regressions by [X]%.
12. Authored comprehensive technical documentation and API specifications, accelerating new hire onboarding by [duration].
13. Partnered with product managers and UI/UX designers to translate requirements into [number] production-ready features.
14. Instituted automated linting and pre-commit hooks, standardizing code quality across [number] repositories.
15. Mentored [number] junior engineers on best practices in [skill] and automated testing.
`,
    };
  }

  if (sectionKey === "keyword_inventory") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## Strategic ATS Keyword & Skill Architecture
ATS search algorithms index resumes by extracting exact and semantic keyword matches from job descriptions. Below is the optimized keyword taxonomy for **${targetRole}** in **${input.industry}**.

### 1. Core Technical & Language Keywords
- **Primary Languages & Frameworks**: ${skills}
- **Architecture Paradigms**: Microservices, Event-Driven Architecture, RESTful API Design, GraphQL, Clean Architecture, Domain-Driven Design (DDD).
- **Data Stores & Caching**: PostgreSQL, MySQL, MongoDB, Redis, In-Memory Caching, Connection Pooling.
- **Asynchronous Processing**: Message Queues, Kafka, RabbitMQ, BullMQ, Background Job Workers.

### 2. DevOps, Tooling & Cloud Infrastructure
- **Cloud Providers**: AWS (EC2, S3, ECS, Lambda), GCP (Cloud Run, GKE), Azure.
- **CI/CD & Containers**: Docker, Kubernetes, GitHub Actions, GitLab CI, Terraform.
- **Observability & Diagnostics**: Prometheus, Grafana, OpenTelemetry, ELK Stack, Distributed Tracing.

### 3. Engineering Practices & Collaboration
- **Testing & Quality**: Unit Testing, Integration Testing, End-to-End (E2E) Testing, Mocking, TDD.
- **Agile Methodologies**: Sprint Planning, Blameless Post-Mortems, Backlog Grooming, Jira.
- **Code Review & Standards**: Static Code Analysis, ESLint, Prettier, Peer Code Reviews.
`,
    };
  }

  if (sectionKey === "outreach_templates") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## 3 Tailored Cover Letter Templates

### Template 1: Standard High-Impact Technical Application
\`\`\`text
Dear [Hiring Manager Name / Engineering Team],

I am writing to express my strong interest in the ${targetRole} opening at [Company Name]. Having tracked your recent milestones in [project_name], I was excited to see this role open up.

Over the past [duration], I have specialized in building robust software solutions with ${skills}. At [Company Name], I:
- Architected and delivered [feature], improving throughput by [metric]% and serving [number] active users.
- Reduced database bottleneck queries by [X%] through indexing and query profiling in [tool].
- Spearheaded team-wide adoption of automated testing, raising coverage from [metric]% to [metric]%.

Given [Company Name]'s focus on scalability and engineering rigor, I am confident I can make an immediate contribution to your technical roadmap.

Thank you for your time, and I look forward to discussing how my experience aligns with your team's goals.

Sincerely,  
[Your Name] | [Phone Number] | [LinkedIn Profile]
\`\`\`

---

### Template 2: Transition & Rapid Learner Application
\`\`\`text
Dear [Hiring Team],

As an engineer passionate about building scalable digital systems, I was immediately drawn to the ${targetRole} opportunity at [Company Name]. 

While collaborating on [project_name], I designed and deployed full-stack modules using ${skills}, handling [metric] daily API requests. My core strength lies in quickly deconstructing complex domain requirements into clean, testable code.

I welcome the opportunity to speak with you regarding how my technical agility can accelerate your upcoming quarterly deliverables.

Warm regards,  
[Your Name]
\`\`\`

---

### Template 3: Senior Technical Leadership & Systems
\`\`\`text
Dear [VP of Engineering / Hiring Manager],

I am applying for the ${targetRole} role at [Company Name]. Throughout my career, I have focused on solving high-scale distributed systems challenges, mentoring engineers, and translating product vision into reliable architecture.

Most recently, I led a team of [team_size] engineers to migrate legacy services to a modern [tech_stack] stack, resulting in an [X%] decrease in cloud hosting expenses and zero downtime during peak seasonal traffic.

I would be thrilled to bring this operational focus to [Company Name].

Best regards,  
[Your Name]
\`\`\`

---

## 5 High-Conversion Cold Outreach & LinkedIn Scripts

### Script 1: LinkedIn DM to Recruiter / Talent Partner
\`\`\`text
Hi [Recruiter Name],

I noticed you're leading talent acquisition for the ${targetRole} opening at [Company Name]. 

I am a ${experienceLevel} engineer specializing in ${skills}. Recently, I built [project_name], which improved [metric]% efficiency and handled [number] daily users.

I have submitted my official application via your portal and would appreciate 5 minutes to highlight how my technical background matches your team's needs.

Best,  
[Your Name]
\`\`\`

### Script 2: LinkedIn DM to Engineering Hiring Manager
\`\`\`text
Hi [Hiring Manager Name],

I've been following [Company Name]'s recent work with [tech_stack / product], especially how your team solved [problem]. 

As an engineer working with ${skills}, I recently tackled a similar challenge—refactoring our [feature] to reduce latency by [metric]%. 

I saw your open ${targetRole} role and would love to share a couple of observations on how I could contribute to your current sprint targets. Would you be open to a brief chat this week?

Thanks,  
[Your Name]
\`\`\`

### Script 3: Cold Email to Startup Founder / CTO
\`\`\`text
Subject: ${targetRole} for [Company Name] - Scalable backend & [skill]

Hi [Founder Name],

Congrats on the recent launch of [feature / milestone]. 

I'm reaching out because I specialize in ${skills} and love building early-stage products. In my previous work, I designed and scaled APIs supporting [number] concurrent users with [metric]% uptime.

I know your team is moving fast, so I've already reviewed your open ${targetRole} requirements. Attached is my single-page resume. 

Let me know if you have 10 minutes to connect this week.

Best,  
[Your Name] | [Portfolio Link]
\`\`\`

### Script 4: Post-Interview Value-Add Follow-Up
\`\`\`text
Subject: Thank you / Follow-up thoughts on [Discussion Topic] - ${targetRole}

Hi [Interviewer Name],

Thank you for taking the time to speak with me today regarding the ${targetRole} role. I really enjoyed our discussion around [specific challenge mentioned during interview].

After our call, I was thinking more about the latency trade-off we discussed with [tool]. I jotted down a quick 3-step proof-of-concept outline that might help streamline that cache invalidation: [Brief 1-sentence idea].

I remain very excited about the prospect of joining [Company Name].

Warmly,  
[Your Name]
\`\`\`

### Script 5: Requesting an Alumni Referral
\`\`\`text
Hi [Alumni Name],

Hope you're doing well! I saw that you're currently working as a [Role] at [Company Name]. As a fellow [College / University] alum, it's inspiring to see your journey there.

I'm currently preparing to apply for the ${targetRole} role (Job ID: [Job ID]) and my experience in ${skills} closely matches the job description.

Would you be open to reviewing my resume and considering a referral if you feel I'm a strong fit?

Thank you so much for your time and guidance!

Best regards,  
[Your Name]
\`\`\`
`,
    };
  }

  if (sectionKey === "resume_checklist") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## 20-Point ATS Pre-Submission Checklist

Before submitting your resume to any job portal or referral link, complete this comprehensive audit.

### Formatting & Layout (ATS Compliance)
- [ ] **1. Single Column Layout**: Resumes strictly use single-column layout without tables, graphics, text boxes, or columns.
- [ ] **2. Standard Heading Taxonomy**: Headings use universal labels: *Summary, Experience, Projects, Skills, Education*.
- [ ] **3. Selectable Plain Text**: Text in PDF is copy-pasteable (not an image snapshot or scanned document).
- [ ] **4. Clear Typography**: Standard system fonts (Inter, Arial, Calibri, Georgia) sized between 10pt and 12pt.
- [ ] **5. File Naming**: Saved cleanly as \`FirstName_LastName_${targetRole.replace(/\s+/g, "_")}_Resume.pdf\`.

### Content & Impact Metrics
- [ ] **6. Action Verb Placement**: Every bullet begins with a decisive past-tense action verb (e.g. *Architected, Engineered, Optimized*).
- [ ] **7. Quantified Results**: At least 70% of bullets contain tangible metrics (*[metric]%, [duration], [number]*).
- [ ] **8. Keyword Matching**: Core keywords from the target job description (${skills}) appear naturally in summary and experience.
- [ ] **9. Contact Information**: Includes City, State, Phone, Professional Email, LinkedIn URL, and GitHub/Portfolio link.
- [ ] **10. Zero Grammatical Errors**: Thoroughly proofread for tense consistency (past tense for previous roles, present tense for current).

### Integrity & Guidelines
- [ ] **11. No Proprietary Leaks**: Does not disclose confidential company metrics, client names, or NDA-protected systems.
- [ ] **12. Authentic Claims**: Every metric and tool mentioned can be defended technically during live interview probing.
- [ ] **13. Length Discipline**: Exactly 1 page for < 5 years of experience; maximum 2 pages for senior engineering leads.
- [ ] **14. Chronological Order**: Work history listed in reverse chronological order with exact month and year dates.
- [ ] **15. Final Clean Export**: All template fill-in tokens have been replaced with real personal achievements.
`,
    };
  }

  // Placement Guide sections
  if (sectionKey === "skills_assessment") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## Skills Self-Assessment & Diagnostic Benchmark

Evaluate your readiness across the 4 foundational pillars required for campus placement and off-campus technical drives.

| Competency Area | Beginner (1-2) | Intermediate (3-4) | Placement Ready (5) | Your Score |
| :--- | :--- | :--- | :--- | :--- |
| **Data Structures & Algorithms** | Basic arrays and loops | Solves standard LeetCode Mediums; knows HashMaps & Trees | Solves dynamic programming and graphs with optimal time/space complexity | [ ] / 5 |
| **Core Domain (${skills})** | Knows syntax and basic functions | Builds CRUD web applications with database integrations | Understands internal engine workings, async I/O, and caching | [ ] / 5 |
| **CS Fundamentals (DBMS, OS, CN)** | Memorized basic definitions | Explains ACID properties, indexing, and process scheduling | Explains query execution plans, TCP handshakes, and deadlock recovery | [ ] / 5 |
| **Communication & HR** | Hesitant in verbal responses | Answers standard questions with basic examples | Delivers structured STAR frameworks with poise and confidence | [ ] / 5 |

> **Score Interpretation**:
> - **16 - 20**: Placement Ready. Focus on timed mock interviews and company-specific question patterns.
> - **11 - 15**: Moderate Readiness. Dedicate 2 weeks to strengthening your weakest pillar.
> - **Below 10**: Foundation Phase. Follow the 12-week roadmap diligently before scheduling live interviews.
`,
    };
  }

  if (sectionKey === "preparation_roadmap") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## 12-Week Strategic Placement Roadmap

### Phase 1: Foundation & Diagnostics (Weeks 1 - 4)
- **Week 1: Algorithmic Foundations**: Arrays, Strings, Two Pointers, Sliding Window. Complete 20 fundamental practice questions.
- **Week 2: Data Structures**: Linked Lists, Stacks, Queues, Binary Trees. Focus on recursive tree traversals.
- **Week 3: Core CS Subjects**: DBMS (ER diagrams, SQL queries, Normalization, ACID).
- **Week 4: Operating Systems & Networks**: Process vs Thread, CPU scheduling, Virtual Memory, TCP vs UDP, DNS resolution.

### Phase 2: Advanced Technical & Projects (Weeks 5 - 8)
- **Week 5: Advanced DSA**: Heaps, Graphs (BFS, DFS, Dijkstra), Backtracking.
- **Week 6: Dynamic Programming**: 1D and 2D DP patterns (Knapsack, LCS, LIS).
- **Week 7: Capstone Project Sprint**: Build or polish your primary technical project using ${skills}. Implement unit tests and write an exhaustive README.
- **Week 8: System Architecture & Low-Level Design**: Object-oriented design patterns (Factory, Singleton, Observer), schema design, and API rate-limiting.

### Phase 3: Mock Drives, Resume & Placement Sprints (Weeks 9 - 12)
- **Week 9: Resume & Portfolio Finalization**: Audit resume with the 20-point ATS checklist; setup GitHub showcase.
- **Week 10: Aptitude & Verbal Sprints**: Practice speed math, quantitative aptitude, and logical puzzles.
- **Week 11: Behavioral & STAR Rehearsals**: Master 10 STAR stories covering teamwork, conflict, leadership, and failures.
- **Week 12: Full Mock Drives & Revision**: Take 3 timed mock assessments under placement conditions. Rest and mental preparation.
`,
    };
  }

  if (sectionKey === "coding_domain_prep") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: true,
      contentMarkdown: `# ${sectionTitle}

> *Note: High-frequency practice problems and core concepts commonly tested in campus placement coding assessments.*

### Practice Challenge: Group Anagrams with Frequency Hash
**Difficulty**: Medium | **Domain**: DSA & Hashing

#### Problem Statement
Given an array of strings, group all anagrams together into sub-lists.

\`\`\`typescript
export function groupAnagrams(strs: string[]): string[][] {
  const map = new Map<string, string[]>();

  for (const s of strs) {
    // Generate character count key (e.g. #1#0#2...)
    const count = new Array(26).fill(0);
    for (let i = 0; i < s.length; i++) {
      count[s.charCodeAt(i) - 97]++;
    }
    const key = count.join("#");
    
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(s);
  }

  return Array.from(map.values());
}
\`\`\`

- **Time Complexity**: O(N * K), where N is number of strings and K is maximum string length.
- **Space Complexity**: O(N * K) to store the grouped anagram map.

---

### Core Subject Rapid-Fire Placement Questions
1. **Explain the difference between clustered and non-clustered index in SQL.**
   - *Answer*: A clustered index alters the physical storage order of rows on disk (only 1 per table, usually primary key). A non-clustered index creates a separate index table pointing to the physical row data.
2. **What is the difference between a process and a thread?**
   - *Answer*: A process is an executing program instance with its own isolated memory space. A thread is the smallest unit of execution that shares the parent process's memory heap and resources.
`,
    };
  }

  if (sectionKey === "project_portfolio_ideas") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: true,
      contentMarkdown: `# ${sectionTitle}

## 3 Resume-Ready Capstone Project Blueprints

### Project 1: Distributed URL Shortener & Analytics Platform
- **Tech Stack**: ${skills}, Redis, PostgreSQL, Docker
- **Architecture**:
  - Base62 hashing algorithm with distributed Snowflake ID generator.
  - Redis cache-aside pattern for sub-5ms URL redirects.
  - Asynchronous background worker recording click analytics (IP, Geo-location, User-Agent).
- **Resume Bullet Formula**:
  - *Architected distributed URL shortener using ${skills} and Redis, handling [number] redirects daily with sub-5ms p95 latency.*

---

### Project 2: Collaborative Real-Time Code Execution Environment
- **Tech Stack**: React, WebSockets, Node.js, Dockerized Isolation Sandbox
- **Architecture**:
  - Client-side WebSocket sync engine for real-time multiplayer editing.
  - Isolated container runtime executing code safely with memory/CPU quotas.
- **Resume Bullet Formula**:
  - *Engineered web-based live code sandbox utilizing isolated Docker runtimes, preventing malicious system calls and supporting [number] concurrent sessions.*
`,
    };
  }

  if (sectionKey === "interview_communication_tracker") {
    return {
      key: sectionKey,
      title: sectionTitle,
      isCode: false,
      contentMarkdown: `# ${sectionTitle}

## Group Discussion (GD) & HR Interview Framework

### Group Discussion Rules of Engagement
1. **Initiate with Definition**: If you know the topic well, initiate with a balanced definition and 2 key dimensions.
2. **The 3-Point Contribution Framework**: Whenever entering the discussion, structure as:
   - *Acknowledge*: "Building on Rohan's point regarding digital infrastructure..."
   - *Point*: "We must also consider the cybersecurity and privacy implications..."
   - *Example*: "For instance, in recent digital payment adoption..."
3. **Never Interrupt Aggressively**: Use gentle verbal pivots: *"That is a valid point, and another angle to consider is..."*

---

## Guide to Using Your Excel Application Tracker
Included in your customer download is **\`Placement Application Tracker.xlsx\`**:
1. **Log Every Drive**: Record Company Name, Target Role, Application Date, and Referral source immediately upon applying.
2. **Status Color Coding**: Update Round Status (*Applied, Online Test, Technical Round, HR Round, Offer*).
3. **Post-Interview Retrospective**: In the Notes column, write down 2 questions you stumbled on so you can research them before your next interview.
`,
    };
  }

  return {
    key: sectionKey,
    title: sectionTitle,
    isCode: false,
    contentMarkdown: `# ${sectionTitle}

## Professional Guidance for ${targetRole}
This guide provides actionable benchmarks, frameworks, and practical templates built specifically for **${experienceLevel}** professionals in the **${input.industry}** industry.

### Core Objectives
- Master the primary skills: **${skills}**
- Apply structured frameworks to stand out among candidates
- Measure success with concrete metrics: [metric]% improvement across key workflows
`,
  };
}

export function generateMockReviewPass(
  sections: Array<{ key: string; title: string; contentMarkdown: string }>
): ReviewPassOutput {
  const flags: ReviewPassOutput["flags"] = [];

  for (const sec of sections) {
    if (sec.contentMarkdown.includes("[VERIFY]")) {
      flags.push({
        sectionKey: sec.key,
        severity: "critical",
        message: `Section contains unverified claims marked with [VERIFY]. Must be confirmed or removed before export.`,
        suggestion: "Verify against company documentation or remove the claim.",
      });
    }

    if (sec.contentMarkdown.includes("guaranteed job") || sec.contentMarkdown.includes("100% placement")) {
      flags.push({
        sectionKey: sec.key,
        severity: "critical",
        message: "Content violates rule against promising guaranteed job placement.",
        suggestion: "Replace with realistic phrasing such as 'strengthen interview readiness'.",
      });
    }
  }

  return {
    flags,
    overallAssessment:
      flags.length === 0
        ? "All quality criteria passed. Content conforms strictly to career guidance principles with zero unverified claims."
        : `Identified ${flags.length} review item(s) that require attention before final export.`,
    isExportReady: flags.filter((f) => f.severity === "critical").length === 0,
  };
}

export function generateMockSellerAssets(input: NewProductInput): SellerAssetData {
  const { targetRole, experienceLevel, type, brandName } = input;
  const productLabel =
    type === "INTERVIEW_PREP"
      ? "Interview Preparation Kit"
      : type === "RESUME_KIT"
      ? "ATS Resume & Outreach Kit"
      : "Campus Placement Master Guide";

  return {
    titleOptions: [
      `The Ultimate ${targetRole} ${productLabel} (${experienceLevel}) - Topmate Edition`,
      `Ace Your ${targetRole} Interviews: Comprehensive ${productLabel} with Real Frameworks`,
      `${targetRole} Career Accelerator Kit: Battle-Tested Templates & Practice Guide`,
    ],
    description: `Land your dream role as a **${targetRole}** with this exhaustive, field-tested career toolkit from ${brandName}. Designed specifically for ${experienceLevel} engineers, this package eliminates guesswork with structured practice questions, ATS-compliant resume templates, STAR framework behavioral answers, and proven outreach scripts.`,
    whatIncluded: `- Full A4 PDF Comprehensive Product Guide (Clean, pagination-safe, modern typography)
- Fully editable DOCX templates (single-column, 100% ATS-friendly, zero text in images)
- 50+ curated practice questions with in-depth answers, edge cases, and follow-ups
- 10 structured STAR behavioral interview answer frameworks
- 30 metric-driven resume bullet formulas
- 'Start Here' Quick Action Onboarding Guide`,
    whoFor: `Targeted specifically for ${experienceLevel} candidates, working professionals preparing for technical interviews, and ambitious engineers aiming for Tier-1 product companies and high-growth tech startups.`,
    whoNotFor: `Not for individuals seeking shortcuts, leaked exam questions, or passive reading without executing hands-on practice.`,
    faq: [
      {
        question: "Is this kit suitable for ATS scanners?",
        answer: "Yes, all resume templates adhere strictly to single-column, standard heading formatting with zero tables or image text.",
      },
      {
        question: "Are these questions from real company leaks?",
        answer: "No. These are realistic, expert-crafted practice questions designed to simulate actual interview rounds and test core problem-solving depth.",
      },
      {
        question: "Can I customize the files for my background?",
        answer: "Absolutely. You receive both the ready-to-read PDF and fully editable DOCX source files so you can insert your personal metrics easily.",
      },
    ],
    priceMin: 399,
    priceMax: 999,
    promoPosts: [
      {
        platform: "LinkedIn",
        content: `Cracking the ${targetRole} interview isn't about memorizing 500 questions—it's about structured frameworks.\n\nI just packaged everything needed to succeed as a ${targetRole} into the '${productLabel}':\n✅ Round-by-round interview architecture\n✅ Curated practice problems with trade-offs\n✅ STAR behavioral templates\n✅ ATS-tested resume templates\n\nGrab your copy on Topmate now: [Link in comments]`,
      },
      {
        platform: "Twitter/X",
        content: `Preparing for ${targetRole} interviews? Stop wasting weeks on unstructured blogs.\n\nHere is a complete, practical kit with practice problems, STAR frameworks, and ATS resume templates.\n\nGet the toolkit on Topmate today: [Link]`,
      },
      {
        platform: "Community/WhatsApp",
        content: `Hey everyone! For anyone preparing for upcoming ${targetRole} drives, I've compiled a comprehensive ${productLabel} with actionable roadmaps, interview frameworks, and ATS-ready templates. Check it out on Topmate here: [Link]`,
      },
    ],
  };
}
