import { db } from "./index";
import {
  users,
  skills,
  userSkills,
  posts,
  postVotes,
  forumAnswers,
  teams,
  teamMembers,
  teamInvitations,
  applications,
  tasks,
  taskContributions,
  rewardTransactions,
  events,
  eventEnrollments,
  skillPrograms,
  certificates,
  collaborationPartners,
  notifications,
  auditLogs,
} from "./schema";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  console.log("🌱 Seeding SohayDesk Database...");

  // Check if users already exist
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    console.log("Database already seeded. Skipping initial population.");
    return;
  }

  const passwordHash = await bcrypt.hash("sohay123", 10);

  // 1. Insert Core Skills
  const skillList = [
    { name: "Next.js", category: "Technical" },
    { name: "React", category: "Technical" },
    { name: "Node.js", category: "Technical" },
    { name: "PostgreSQL", category: "Technical" },
    { name: "Python", category: "Technical" },
    { name: "FastAPI", category: "Technical" },
    { name: "Tailwind CSS", category: "Technical" },
    { name: "UI/UX Design", category: "Design" },
    { name: "Figma", category: "Design" },
    { name: "Business Analysis", category: "Business" },
    { name: "Digital Marketing", category: "Business" },
    { name: "Machine Learning", category: "AI & Data" },
    { name: "PyTorch", category: "AI & Data" },
    { name: "Bangla NLP", category: "AI & Data" },
    { name: "System Architecture", category: "Technical" },
    { name: "Community Organizing", category: "Social" },
  ];

  await db.insert(skills).values(skillList).onConflictDoNothing();

  // 2. Insert Users
  const insertedUsers = await db
    .insert(users)
    .values([
      {
        email: "admin@sohaydesk.org",
        passwordHash,
        fullName: "Farhan Rahman",
        role: "admin",
        isEmailVerified: true,
        headline: "Platform Operations & Community Moderator at SohayDesk",
        bio: "Dedicated to empowering students, young innovators, and community contributors across all universities in Bangladesh.",
        location: "Dhanmondi, Dhaka",
        university: "Bangladesh University of Engineering and Technology (BUET)",
        department: "Computer Science & Engineering",
        batch: "2018",
        availability: "available_for_work",
        cvVisibility: "public",
        meritCoins: 850,
        xp: 4200,
        rank: "Elite Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "tanvir.buet@sohaydesk.org",
        passwordHash,
        fullName: "Tanvir Hasan",
        role: "university_student",
        isEmailVerified: true,
        headline: "Fullstack & AI Engineer | Team Nexus Lead | BUET CSE '21",
        bio: "Passionate about building scalable web apps and AI tools for Bangladesh. Champion of BUET Hackathon 2025. Available for cross-university projects.",
        location: "Palashi, Dhaka",
        university: "Bangladesh University of Engineering and Technology (BUET)",
        department: "Computer Science & Engineering",
        batch: "Batch 21",
        studentId: "2105088",
        isStudentVerified: true,
        availability: "available_for_team",
        cvVisibility: "public",
        githubUrl: "https://github.com/tanvir-buet-dev",
        linkedinUrl: "https://linkedin.com/in/tanvir-hasan-buet",
        portfolioUrl: "https://tanvirhasan.dev",
        meritCoins: 380,
        xp: 1850,
        rank: "Advanced Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "sumaiya.du@sohaydesk.org",
        passwordHash,
        fullName: "Sumaiya Akter",
        role: "university_student",
        isEmailVerified: true,
        headline: "Product & UI/UX Designer | Dhaka University Fine Arts",
        bio: "Designing accessible digital experiences with a focus on localized Bangla interfaces and cultural aesthetics. Member of Team Nexus.",
        location: "Shahbagh, Dhaka",
        university: "University of Dhaka",
        department: "Graphic Design & Fine Arts",
        batch: "Batch 20",
        studentId: "DU-GD-20412",
        isStudentVerified: true,
        availability: "available_for_work",
        cvVisibility: "application_only",
        githubUrl: "https://github.com/sumaiya-designs",
        linkedinUrl: "https://linkedin.com/in/sumaiya-du-design",
        meritCoins: 210,
        xp: 980,
        rank: "Skilled Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "mahfuz.nsu@sohaydesk.org",
        passwordHash,
        fullName: "Mahfuzur Rahman",
        role: "university_student",
        isEmailVerified: true,
        headline: "Product Strategist & Business Analyst | NSU SBE '21",
        bio: "Bridging tech teams with real business needs. Experienced in financial modeling, user research, and market expansion in Bangladesh.",
        location: "Bashundhara R/A, Dhaka",
        university: "North South University",
        department: "School of Business & Economics",
        batch: "Batch 21",
        studentId: "2121456030",
        isStudentVerified: true,
        availability: "available_for_team",
        cvVisibility: "application_only",
        linkedinUrl: "https://linkedin.com/in/mahfuz-nsu-biz",
        meritCoins: 160,
        xp: 720,
        rank: "Skilled Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "arman.brac@sohaydesk.org",
        passwordHash,
        fullName: "Arman Hossain",
        role: "university_student",
        isEmailVerified: true,
        headline: "Frontend & Mobile Specialist | BRAC University CSE '22",
        bio: "Building high performance React, Next.js and React Native apps. Loves participating in inter-university hackathons.",
        location: "Merul Badda, Dhaka",
        university: "BRAC University",
        department: "Computer Science & Engineering",
        batch: "Batch 22",
        studentId: "22101589",
        isStudentVerified: true,
        availability: "available_for_work",
        cvVisibility: "public",
        githubUrl: "https://github.com/arman-brac-dev",
        meritCoins: 240,
        xp: 1250,
        rank: "Skilled Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "nusrat.sust@sohaydesk.org",
        passwordHash,
        fullName: "Nusrat Jahan",
        role: "university_student",
        isEmailVerified: true,
        headline: "Data Scientist & NLP Researcher | SUST SWE '21",
        bio: "Specializing in Bangla NLP, speech datasets, and statistical machine learning. Lead organizer for Sylhet Pythonistas.",
        location: "Akhalia, Sylhet",
        university: "Shahjalal University of Science and Technology (SUST)",
        department: "Software Engineering",
        batch: "Batch 21",
        studentId: "2021831045",
        isStudentVerified: true,
        availability: "available_for_team",
        cvVisibility: "public",
        meritCoins: 190,
        xp: 1040,
        rank: "Skilled Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "dr.sadia@sohaydesk.org",
        passwordHash,
        fullName: "Dr. Sadia Afroze",
        role: "professional",
        isEmailVerified: true,
        headline: "Principal AI Architect & Mentor | Ex-Research Fellow at BUET",
        bio: "12+ years in enterprise cloud architectures and machine learning systems. Passionate about mentoring students and guiding real-world impact projects.",
        location: "Gulshan-2, Dhaka",
        university: "Bangladesh University of Engineering and Technology (BUET)",
        department: "Computer Science & Engineering (Alumni)",
        batch: "Batch 2012",
        availability: "available_for_volunteering",
        cvVisibility: "public",
        githubUrl: "https://github.com/drsadia-ai",
        linkedinUrl: "https://linkedin.com/in/dr-sadia-afroze",
        meritCoins: 720,
        xp: 3600,
        rank: "Elite Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "kamrul.hasan@sohaydesk.org",
        passwordHash,
        fullName: "Kamrul Hasan",
        role: "professional",
        isEmailVerified: true,
        headline: "Senior Site Reliability Engineer & Cloud Architect",
        bio: "Specializing in high throughput distributed systems, Kubernetes, and PostgreSQL optimization. Volunteer tech speaker across Bangladeshi tech clubs.",
        location: "Uttara, Dhaka",
        university: "Islamic University of Technology (IUT)",
        department: "Computer Science & Information Technology",
        batch: "Batch 2015",
        availability: "available_for_work",
        cvVisibility: "public",
        meritCoins: 510,
        xp: 2850,
        rank: "Advanced Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "rahim.shop@sohaydesk.org",
        passwordHash,
        fullName: "Rahim Chowdhury",
        role: "general_user",
        isEmailVerified: true,
        headline: "Local Retailer & Founder of 'Chowdhury Grocers'",
        bio: "Managing a busy retail store in Dhanmondi. Seeking young energetic Bangladeshi student talent to digitize our inventory and daily billing.",
        location: "Dhanmondi 27, Dhaka",
        availability: "available_for_work",
        cvVisibility: "private",
        meritCoins: 80,
        xp: 320,
        rank: "Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
      },
      {
        email: "fariha.club@sohaydesk.org",
        passwordHash,
        fullName: "Fariha Tasnim",
        role: "general_user",
        isEmailVerified: true,
        headline: "President of Green Earth Social Initiative Dhaka",
        bio: "Organizing environmental cleanups, tree plantations, and emergency relief drives across university campuses in Bangladesh.",
        location: "Dhaka University Campus, Dhaka",
        availability: "available_for_volunteering",
        cvVisibility: "private",
        meritCoins: 140,
        xp: 610,
        rank: "Skilled Contributor",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      },
    ])
    .returning();

  const adminUser = insertedUsers[0];
  const tanvirUser = insertedUsers[1];
  const sumaiyaUser = insertedUsers[2];
  const mahfuzUser = insertedUsers[3];
  const armanUser = insertedUsers[4];
  const nusratUser = insertedUsers[5];
  const drSadiaUser = insertedUsers[6];
  const kamrulUser = insertedUsers[7];
  const rahimUser = insertedUsers[8];
  const farihaUser = insertedUsers[9];

  // 3. User Skills
  await db.insert(userSkills).values([
    { userId: tanvirUser.id, skillName: "Next.js", proficiencyLevel: "expert" },
    { userId: tanvirUser.id, skillName: "PostgreSQL", proficiencyLevel: "expert" },
    { userId: tanvirUser.id, skillName: "Python", proficiencyLevel: "intermediate" },
    { userId: sumaiyaUser.id, skillName: "UI/UX Design", proficiencyLevel: "expert" },
    { userId: sumaiyaUser.id, skillName: "Figma", proficiencyLevel: "expert" },
    { userId: mahfuzUser.id, skillName: "Business Analysis", proficiencyLevel: "expert" },
    { userId: armanUser.id, skillName: "React", proficiencyLevel: "expert" },
    { userId: armanUser.id, skillName: "Tailwind CSS", proficiencyLevel: "expert" },
    { userId: nusratUser.id, skillName: "Machine Learning", proficiencyLevel: "expert" },
    { userId: nusratUser.id, skillName: "PyTorch", proficiencyLevel: "expert" },
    { userId: nusratUser.id, skillName: "Bangla NLP", proficiencyLevel: "expert" },
    { userId: drSadiaUser.id, skillName: "System Architecture", proficiencyLevel: "expert" },
    { userId: drSadiaUser.id, skillName: "Machine Learning", proficiencyLevel: "expert" },
  ]);

  // 4. Create Cross-University Teams
  const insertedTeams = await db
    .insert(teams)
    .values([
      {
        leaderId: tanvirUser.id,
        name: "Team Nexus",
        logoUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80",
        description: "Multidisciplinary cross-university innovation squad uniting BUET engineering, DU design, NSU business, and BRACU frontend excellence.",
        specialization: "Fullstack Web & Mobile Platforms, Enterprise Dashboards",
        requiredSkills: ["Next.js", "PostgreSQL", "Figma", "Business Analysis", "React"],
        maxMembers: 6,
        availabilityStatus: "open",
        reputationScore: 480,
      },
      {
        leaderId: nusratUser.id,
        name: "SUST CodeCrafters",
        logoUrl: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=150&auto=format&fit=crop&q=80",
        description: "Research & data science team focused on NLP, machine learning models for local languages, and high performance data pipelines.",
        specialization: "Artificial Intelligence, Bangla NLP, Computer Vision",
        requiredSkills: ["Python", "PyTorch", "Bangla NLP", "FastAPI"],
        maxMembers: 5,
        availabilityStatus: "open",
        reputationScore: 340,
      },
      {
        leaderId: farihaUser.id,
        name: "Dhaka Green Volunteers Taskforce",
        logoUrl: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=150&auto=format&fit=crop&q=80",
        description: "Student community volunteers working on environmental cleanup, tree plantation campaigns, and university awareness seminars.",
        specialization: "Social Impact, Event Management, Public Outreach",
        requiredSkills: ["Community Organizing", "Digital Marketing", "Public Relations"],
        maxMembers: 8,
        availabilityStatus: "open",
        reputationScore: 210,
      },
    ])
    .returning();

  const teamNexus = insertedTeams[0];
  const teamCodeCrafters = insertedTeams[1];

  // Team Members
  await db.insert(teamMembers).values([
    // Team Nexus: BUET, DU, NSU, BRAC
    { teamId: teamNexus.id, userId: tanvirUser.id, roleTitle: "Team Lead & Backend Specialist" },
    { teamId: teamNexus.id, userId: sumaiyaUser.id, roleTitle: "UI/UX & Brand Lead (DU)" },
    { teamId: teamNexus.id, userId: mahfuzUser.id, roleTitle: "Business Analyst & QA (NSU)" },
    { teamId: teamNexus.id, userId: armanUser.id, roleTitle: "Frontend & Mobile Specialist (BRACU)" },
    // SUST CodeCrafters
    { teamId: teamCodeCrafters.id, userId: nusratUser.id, roleTitle: "Team Lead & ML Researcher" },
    { teamId: teamCodeCrafters.id, userId: kamrulUser.id, roleTitle: "Cloud Architecture Advisor" },
  ]);

  // 5. Community Posts
  const insertedPosts = await db
    .insert(posts)
    .values([
      // Help Post 1 (Active application by Team Nexus)
      {
        authorId: rahimUser.id,
        category: "help",
        status: "approved",
        title: "Local Grocery Shop in Dhanmondi Needs Modern POS & Inventory Web System",
        description:
          "We operate 'Chowdhury Grocers' in Dhanmondi 27. We currently record daily transactions in paper registers which leads to stock discrepancies. We need a modern, bilingual (English/Bangla) web-based POS and inventory tracking system with barcode support and daily profit-loss reporting. We welcome student teams or dedicated individuals.",
        location: "Dhanmondi, Dhaka",
        upvotes: 24,
        viewsCount: 180,
        paidType: "paid",
        budget: "BDT 15,000",
        applicationPreference: "either",
        deadline: "14 Days",
        requiredSkills: ["Next.js", "PostgreSQL", "UI/UX Design", "Business Analysis"],
      },
      // Help Post 2 (Completed task)
      {
        authorId: farihaUser.id,
        category: "help",
        status: "approved",
        title: "University Welfare Club Needs Bilingual Volunteer Registration & Donation Portal",
        description:
          "Our inter-university green initiative needs a mobile-responsive landing page where students across Dhaka, Chittagong, and Sylhet can sign up as campus volunteers, view upcoming plantation drives, and make small voluntary contributions via bKash/Nagad information pages.",
        location: "University of Dhaka Campus",
        upvotes: 38,
        viewsCount: 310,
        paidType: "unpaid",
        budget: "Unpaid / Volunteer (Merit Coins + Official Certificate)",
        applicationPreference: "team",
        deadline: "10 Days",
        requiredSkills: ["React", "Tailwind CSS", "Figma", "Community Organizing"],
      },
      // Help Post 3 (Open Help Request)
      {
        authorId: tanvirUser.id,
        category: "help",
        status: "approved",
        title: "Mentorship & Code Review Needed for Bangla Document OCR & Handwriting Extraction",
        description:
          "Our university research group is training a PyTorch model for recognizing handwritten historical Bangla administrative records. We have a 25,000-page dataset and need an experienced research mentor or professional engineer to review our data augmentation pipeline and loss convergence.",
        location: "BUET, Dhaka (Remote)",
        upvotes: 19,
        viewsCount: 145,
        paidType: "paid",
        budget: "BDT 8,000",
        applicationPreference: "individual",
        deadline: "7 Days",
        requiredSkills: ["Python", "PyTorch", "Bangla NLP", "Machine Learning"],
      },
      // Help Post 4 (Open Help Request)
      {
        authorId: armanUser.id,
        category: "help",
        status: "approved",
        title: "Dhaka Stray Animal Rescue Initiative Needs Quick Web App for Rescue Logging",
        description:
          "Volunteer youth group in Mirpur and Uttara needs an emergency triage web form where citizens can upload photos of injured stray cats and dogs with GPS location so nearby volunteer vet students can be dispatched immediately.",
        location: "Mirpur / Uttara, Dhaka",
        upvotes: 45,
        viewsCount: 420,
        paidType: "unpaid",
        budget: "Volunteer Initiative (Merit Points & Community Impact Award)",
        applicationPreference: "either",
        deadline: "12 Days",
        requiredSkills: ["Next.js", "Figma", "Tailwind CSS"],
      },
      // Help Post 5 (Pending Admin Approval for review demo!)
      {
        authorId: rahimUser.id,
        category: "help",
        status: "pending",
        title: "Chittagong Wholesale Medical Supplies - Expiry Warning & Batch Tracking System",
        description:
          "Wholesale supplier in Agrabad, Chittagong handling over 4,000 pharmaceutical items. We need an automated reminder dashboard that flags batches expiring within 90 days, sends WhatsApp/SMS alerts to retail pharmacies, and generates exportable invoices.",
        location: "Agrabad, Chittagong",
        upvotes: 0,
        viewsCount: 12,
        paidType: "paid",
        budget: "BDT 22,000",
        applicationPreference: "team",
        deadline: "21 Days",
        requiredSkills: ["PostgreSQL", "Node.js", "React", "System Architecture"],
      },
      // Forum Post 1
      {
        authorId: tanvirUser.id,
        category: "forum",
        status: "approved",
        title: "How can undergraduate engineering students in Bangladesh prepare for competitive global remote software roles?",
        description:
          "Many senior students find it challenging to transition from academic textbook assignments to writing maintainable open-source code and cracking system design rounds. What specific milestones and project types make a Bangladeshi student's resume stand out to international and high-growth local tech companies?",
        location: "Academic & Career Discussion",
        upvotes: 52,
        viewsCount: 620,
      },
      // Forum Post 2
      {
        authorId: nusratUser.id,
        category: "forum",
        status: "approved",
        title: "Approaches for handling Bangla phonetic search, transliteration, and spelling variations in PostgreSQL",
        description:
          "When users search in Banglish or informal phonetic spelling (e.g. 'dhanmondi' vs 'ধানমন্ডি' or 'sohay' vs 'সহায়'), how are teams structuring their search pipelines? Has anyone tested pgvector embeddings alongside standard Postgres pg_trgm for localized search?",
        location: "Technical Deep Dive",
        upvotes: 31,
        viewsCount: 410,
      },
      // Achievement Post 1
      {
        authorId: tanvirUser.id,
        category: "achievement",
        status: "approved",
        isVerified: true,
        title: "Team Nexus won 1st Runner-Up at the National Smart Agriculture Hackathon 2025!",
        description:
          "Proud to announce that our multidisciplinary team of students from BUET, DU, and NSU won 2nd place out of 140 teams nationwide! We built 'KishanBani', an automated SMS & Voice advisory system in Bangla for marginal farmers using weather satellite data. Huge thanks to SohayDesk for helping us form this cross-university dream team!",
        location: "National Science & Tech Complex, Dhaka",
        upvotes: 84,
        viewsCount: 890,
        achievementProofUrl: "https://example.com/certificates/hackathon-nexus-2025.pdf",
      },
      // Achievement Post 2
      {
        authorId: nusratUser.id,
        category: "achievement",
        status: "approved",
        isVerified: true,
        title: "Published Open-Source Bangla Regional Dialect Dataset with 10,000+ Verified Audio Clips",
        description:
          "After 4 months of collaborative field recording across Sylhet, Chittagong, and Noakhali, our student volunteer team has officially released the open dataset on HuggingFace for public research. Verified by academic mentors.",
        location: "SUST Computer Center, Sylhet",
        upvotes: 62,
        viewsCount: 540,
        achievementProofUrl: "https://huggingface.co/datasets/bangla-dialects-v1",
      },
      // Achievement Post 3
      {
        authorId: farihaUser.id,
        category: "achievement",
        status: "approved",
        isVerified: false,
        title: "Plantation Milestone: 2,500 Trees Planted Across 12 Public Universities in 2025",
        description:
          "Our network of green campus volunteers has officially concluded the monsoon campaign. A huge shoutout to all student contributors who woke up at 6 AM on Fridays to build a greener Bangladesh!",
        location: "Dhaka, Bangladesh",
        upvotes: 41,
        viewsCount: 380,
      },
    ])
    .returning();

  const helpPost1 = insertedPosts[0]; // Chowdhury Grocers
  const helpPost2 = insertedPosts[1]; // Green Welfare Club
  const forumPost1 = insertedPosts[5]; // Remote roles discussion

  // 6. Forum Answers
  await db.insert(forumAnswers).values([
    {
      postId: forumPost1.id,
      authorId: drSadiaUser.id,
      content:
        "Focus on three pillars: (1) Deep fundamental computer science (Data Structures, concurrency, network protocols). (2) An end-to-end deployed project that solves a genuine problem rather than a clone app. Document your architectural tradeoffs in a well-written README. (3) Active open-source contributions. Start by contributing unit tests or documentation to popular libraries in Next.js or Python ecosystems.",
      isAcceptedSolution: true,
      upvotes: 38,
    },
    {
      postId: forumPost1.id,
      authorId: kamrulUser.id,
      content:
        "Also develop strong async communication skills. In global remote teams, clear pull request descriptions, proactive Slack updates, and thoughtful architectural decision records (ADRs) matter as much as pure coding speed.",
      isAcceptedSolution: false,
      upvotes: 21,
    },
  ]);

  // 7. Work Applications & Task Lifecycle
  // Application 1: Team Nexus applies for Chowdhury Grocers POS
  const insertedApplications = await db
    .insert(applications)
    .values([
      {
        postId: helpPost1.id,
        applicantType: "team",
        applicantId: teamNexus.id,
        submittedByUserId: tanvirUser.id,
        proposal:
          "Team Nexus proposes a modular Next.js 16 + PostgreSQL solution with an intuitive touch-friendly interface designed specifically for local retail counters. Sumaiya (DU) will craft high-contrast Bangla typography and easy buttons; Tanvir (BUET) will build the offline-capable database synchronization and barcode reader; Mahfuz (NSU) will formulate the financial daily report and audit logs.",
        estimatedDuration: "12 Days",
        proposedPrice: "BDT 14,000",
        cvAuthorized: true,
        status: "accepted",
        participantsSnapshot: [
          { name: "Tanvir Hasan", role: "Backend & Systems", university: "BUET" },
          { name: "Sumaiya Akter", role: "UI/UX & Bangla Typography", university: "DU" },
          { name: "Mahfuzur Rahman", role: "Business Modeling & QA", university: "NSU" },
          { name: "Arman Hossain", role: "Frontend Development", university: "BRACU" },
        ],
      },
      // Application 2 for helpPost2 (Green Earth portal)
      {
        postId: helpPost2.id,
        applicantType: "individual",
        applicantId: armanUser.id,
        submittedByUserId: armanUser.id,
        proposal:
          "I will build a lightning-fast responsive registration portal with Tailwind CSS, mobile-first layouts, and an administrative export sheet for volunteer coordinators.",
        estimatedDuration: "6 Days",
        proposedPrice: "Volunteer / Free",
        cvAuthorized: true,
        status: "accepted",
        participantsSnapshot: [
          { name: "Arman Hossain", role: "Frontend Developer", university: "BRAC University" },
        ],
      },
    ])
    .returning();

  const app1 = insertedApplications[0];
  const app2 = insertedApplications[1];

  // 8. Tasks (Work Lifecycle)
  const insertedTasks = await db
    .insert(tasks)
    .values([
      // Task 1: Chowdhury Grocers POS (In Progress / Submitted)
      {
        postId: helpPost1.id,
        applicationId: app1.id,
        title: "Develop POS & Inventory System for Chowdhury Grocers",
        description:
          "Deliver an end-to-end POS billing dashboard with product barcode lookup, low-stock warnings, and daily PDF revenue summaries.",
        assignedToType: "team",
        assigneeId: teamNexus.id,
        status: "in_progress",
        workInstructions:
          "Please test the barcode scanner with standard EAN-13 barcodes commonly used in Bangladeshi FMCG products. Ensure the receipt can print on standard 80mm thermal paper.",
        submissionNotes:
          "Sprint 1 completed! Staging server is deployed with live barcode scanning, product management, and receipt generation. Currently undergoing field testing with shop staff.",
        submissionLinks: "https://chowdhury-grocers-pos-staging.sohaydesk.app",
        meritCoinsRewarded: 120,
        xpRewarded: 250,
      },
      // Task 2: Green Earth Registration Portal (Completed & Verified!)
      {
        postId: helpPost2.id,
        applicationId: app2.id,
        title: "Bilingual Volunteer Registration & Donation Portal",
        description:
          "Mobile-friendly portal for volunteer registration across 12 universities with automated confirmation SMS/Email and donor wall.",
        assignedToType: "individual",
        assigneeId: armanUser.id,
        status: "completed",
        workInstructions: "Ensure clean Bangla font rendering (Noto Sans Bengali) and quick mobile load time.",
        submissionNotes:
          "Completed and deployed to production. Successfully registered 450+ volunteers during the autumn tree planting campaign.",
        submissionLinks: "https://greenearth-bd.org",
        meritCoinsRewarded: 100,
        xpRewarded: 200,
        verifiedByOwnerAt: new Date(),
      },
    ])
    .returning();

  const task1 = insertedTasks[0];
  const task2 = insertedTasks[1];

  // Task Contributions
  await db.insert(taskContributions).values([
    {
      taskId: task1.id,
      userId: tanvirUser.id,
      rolePerformed: "Backend Architecture & Barcode Sync",
      contributionPercentage: 40,
      evidenceText: "Built Postgres schema, thermal printing API, and database transactions.",
      evidenceUrl: "https://github.com/team-nexus-sohay/chowdhury-pos",
      verified: false,
      meritCoins: 50,
      xp: 100,
    },
    {
      taskId: task1.id,
      userId: sumaiyaUser.id,
      rolePerformed: "UI/UX Design & Localized Bangla Layouts",
      contributionPercentage: 30,
      evidenceText: "Designed touch-first mobile and desktop POS screens in Figma.",
      evidenceUrl: "https://figma.com/@sumaiya/chowdhury-pos",
      verified: false,
      meritCoins: 35,
      xp: 75,
    },
    {
      taskId: task1.id,
      userId: mahfuzUser.id,
      rolePerformed: "Business Analysis & Financial Reports",
      contributionPercentage: 30,
      evidenceText: "Created daily profit-loss calculation rules and tax invoice templates.",
      verified: false,
      meritCoins: 35,
      xp: 75,
    },
    {
      taskId: task2.id,
      userId: armanUser.id,
      rolePerformed: "Lead Developer",
      contributionPercentage: 100,
      evidenceText: "Engineered responsive web portal with bilingual toggle.",
      evidenceUrl: "https://github.com/arman-brac-dev/greenearth-portal",
      verified: true,
      meritCoins: 100,
      xp: 200,
    },
  ]);

  // Reward Transactions for verified task
  await db.insert(rewardTransactions).values([
    {
      userId: armanUser.id,
      taskId: task2.id,
      amountCoins: 100,
      amountXp: 200,
      reason: "Verified Task Completion: Bilingual Volunteer Registration & Donation Portal",
      transactionType: "task_completion",
    },
  ]);

  // 9. University Events
  await db.insert(events).values([
    {
      title: "BUET CSE Fest Hackathon 2026",
      coverImage: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&auto=format&fit=crop&q=80",
      university: "Bangladesh University of Engineering and Technology (BUET)",
      organizer: "BUET Computer Club (BCC)",
      category: "hackathon",
      description:
        "The flagship 36-hour inter-university hackathon bringing together the brightest software minds across Bangladesh to solve real-world problems in HealthTech, Smart Cities, and AgTech.",
      location: "ECE Building, BUET Campus, Palashi, Dhaka",
      eventDate: "March 20-22, 2026",
      registrationDeadline: "March 12, 2026",
      availableSeats: 250,
      enrolledSeats: 180,
      eligibility: "Open to all undergraduate university students across Bangladesh (Teams of 3-4)",
      registrationFee: "BDT 1,500 per team",
      isFree: false,
      officialLink: "https://csefest.buet.ac.bd",
    },
    {
      title: "DU National Innovation & Case Competition 2026",
      coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80",
      university: "University of Dhaka",
      organizer: "Dhaka University IT Society (DUITS) & IBA",
      category: "business",
      description:
        "Test your analytical acumen, product strategy, and market feasibility models for emerging tech startups in Southeast Asia.",
      location: "TSC Auditorium, University of Dhaka",
      eventDate: "April 5, 2026",
      registrationDeadline: "March 28, 2026",
      availableSeats: 150,
      enrolledSeats: 95,
      eligibility: "Undergraduate students from any academic discipline",
      registrationFee: "Free",
      isFree: true,
      officialLink: "https://duits.org.bd/innovate-2026",
    },
    {
      title: "NSU Tech Summit & Career Fair 2026",
      coverImage: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&auto=format&fit=crop&q=80",
      university: "North South University",
      organizer: "NSU Young Entrepreneurs Society & ACM Student Chapter",
      category: "career_fair",
      description:
        "Meet engineering leaders, product managers, and HR representatives from 45+ leading tech firms in Bangladesh and global remote companies. Bring your CV!",
      location: "NSU Plaza & Aud-801, Bashundhara R/A, Dhaka",
      eventDate: "March 28, 2026",
      registrationDeadline: "March 25, 2026",
      availableSeats: 800,
      enrolledSeats: 620,
      eligibility: "Students and fresh graduates of all universities in Bangladesh",
      registrationFee: "Free",
      isFree: true,
      officialLink: "https://northsouth.edu/tech-summit",
    },
    {
      title: "SUST Inter-University Programming Contest (IUPC 2026)",
      coverImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80",
      university: "Shahjalal University of Science and Technology (SUST)",
      organizer: "SUST CSE Department & Association",
      category: "programming",
      description:
        "Prestigious competitive programming contest featuring algorithmic challenges designed by national ICPC problem setters.",
      location: "SUST Main Campus, Akhalia, Sylhet",
      eventDate: "May 15-16, 2026",
      registrationDeadline: "May 1, 2026",
      availableSeats: 300,
      enrolledSeats: 210,
      eligibility: "Registered ICPC eligible university teams",
      registrationFee: "BDT 3,000 per team",
      isFree: false,
      officialLink: "https://sust.edu/iupc2026",
    },
    {
      title: "BRACU Workshop: Generative AI & Fine-Tuning for Local Languages",
      coverImage: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80",
      university: "BRAC University",
      organizer: "BRACU AI & Robotics Club",
      category: "workshop",
      description:
        "Hands-on masterclass on parameter-efficient fine-tuning (LoRA, QLoRA) for Bangla LLMs, semantic vector search, and deploying inference pipelines.",
      location: "Building 3, BRAC University New Campus, Badda, Dhaka",
      eventDate: "April 18, 2026",
      registrationDeadline: "April 10, 2026",
      availableSeats: 80,
      enrolledSeats: 68,
      eligibility: "Intermediate Python developers and NLP enthusiasts",
      registrationFee: "BDT 500",
      isFree: false,
      officialLink: "https://bracu.ac.bd/ai-workshop",
    },
  ]);

  // 10. Skill Programs
  const insertedPrograms = await db
    .insert(skillPrograms)
    .values([
      {
        title: "Fullstack Web Systems & Production Engineering",
        provider: "SohayDesk Academy & BUET CSE Club",
        category: "Programming",
        description:
          "Comprehensive 8-week curriculum covering Next.js App Router, PostgreSQL schemas, Drizzle ORM, secure authentication, Docker, and CI/CD pipelines.",
        duration: "8 Weeks (Part-Time)",
        fee: "Free / Merit-Based Selection",
        certificateDetails: "SohayDesk Verified Professional Certificate with unique verifiable serial code",
        isVerified: true,
        enrollmentLink: "https://sohaydesk.org/programs/fullstack-eng",
      },
      {
        title: "Applied Bangla NLP & Vector Search Systems",
        provider: "Bangladesh Open Source Network (BdOSN)",
        category: "Artificial Intelligence",
        description:
          "Practical exploration of tokenizers, embedding models, HuggingFace Transformers, and semantic vector retrieval for Bangladeshi civic applications.",
        duration: "6 Weeks",
        fee: "BDT 2,000 (Scholarships available for public university students)",
        certificateDetails: "BdOSN & Industry Endorsed Certification",
        isVerified: true,
        enrollmentLink: "https://bdosn.org/bangla-nlp",
      },
      {
        title: "UI/UX Design Systems for Localized Emerging Markets",
        provider: "SohayDesk Creative Hub & DU Faculty of Fine Arts",
        category: "Graphic Design",
        description:
          "Mastering user research, wireframing, high-fidelity prototyping, and accessibility for bilingual Bangla-English web and mobile applications.",
        duration: "4 Weeks",
        fee: "Free",
        certificateDetails: "SohayDesk Verified Design Fellow Credential",
        isVerified: true,
        enrollmentLink: "https://sohaydesk.org/programs/design-systems",
      },
      {
        title: "Product Strategy & Technical Business Analysis",
        provider: "Professional Development Circle Dhaka",
        category: "Business Management",
        description:
          "Learn how to translate client requirements into user stories, wireframe specs, financial feasibility studies, and agile sprint plans.",
        duration: "5 Weeks",
        fee: "BDT 1,500",
        certificateDetails: "Certified Associate in Business Analysis (CABA)",
        isVerified: true,
        enrollmentLink: "https://pdcdhaka.org/product-strategy",
      },
    ])
    .returning();

  // Certificates for Tanvir and Arman
  await db.insert(certificates).values([
    {
      userId: tanvirUser.id,
      programId: insertedPrograms[0].id,
      certificateCode: "SHD-2025-BUET-8891",
      title: "Fullstack Web Systems & Production Engineering",
      provider: "SohayDesk Academy & BUET CSE Club",
      issueDate: "December 2025",
      isVerified: true,
      certificateUrl: "https://sohaydesk.org/verify/SHD-2025-BUET-8891",
    },
    {
      userId: armanUser.id,
      programId: insertedPrograms[2].id,
      certificateCode: "SHD-2025-BRAC-4412",
      title: "UI/UX Design Systems for Localized Emerging Markets",
      provider: "SohayDesk Creative Hub",
      issueDate: "January 2026",
      isVerified: true,
      certificateUrl: "https://sohaydesk.org/verify/SHD-2025-BRAC-4412",
    },
  ]);

  // 11. Collaboration Partners
  await db.insert(collaborationPartners).values([
    {
      name: "BUET Computer Club (BCC)",
      logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80",
      description:
        "The oldest and most prestigious student computing club in Bangladesh, organizing premier hackathons and competitive programming workshops.",
      websiteUrl: "https://buetcomputerclub.org",
      facebookUrl: "https://facebook.com/buetcomputerclub",
      category: "student_club",
      isActive: true,
    },
    {
      name: "Dhaka University IT Society (DUITS)",
      logoUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=150&auto=format&fit=crop&q=80",
      description:
        "Pioneering digital literacy and university youth innovation across University of Dhaka since 2011.",
      websiteUrl: "https://duits.org.bd",
      facebookUrl: "https://facebook.com/duits.bd",
      category: "student_club",
      isActive: true,
    },
    {
      name: "North South University Young Entrepreneurs Society (YES!)",
      logoUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=150&auto=format&fit=crop&q=80",
      description:
        "Nurturing business acumen, startup pitches, and multidisciplinary entrepreneurship in Bangladesh.",
      websiteUrl: "https://nsuyes.com",
      facebookUrl: "https://facebook.com/nsuyes",
      category: "student_club",
      isActive: true,
    },
    {
      name: "Bangladesh Open Source Network (BdOSN)",
      logoUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&auto=format&fit=crop&q=80",
      description:
        "National advocacy network championing open-source software, women in technology, and grassroots computing across Bangladesh.",
      websiteUrl: "https://bdosn.org",
      facebookUrl: "https://facebook.com/bdosn",
      category: "community_org",
      isActive: true,
    },
    {
      name: "BASIS Students' Forum",
      logoUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=150&auto=format&fit=crop&q=80",
      description:
        "Connecting university computing students with the software and information services industry in Bangladesh.",
      websiteUrl: "https://basis.org.bd",
      facebookUrl: "https://facebook.com/basisstudentsforum",
      category: "corporate_partner",
      isActive: true,
    },
  ]);

  // 12. Notifications for demo users
  await db.insert(notifications).values([
    {
      userId: rahimUser.id,
      type: "new_application",
      title: "New Work Application Received!",
      message:
        "Team Nexus (BUET, DU, NSU, BRAC) has applied to build the POS & Inventory System for Chowdhury Grocers. Review their proposal and member profiles.",
      link: `/help-requests`,
      isRead: false,
    },
    {
      userId: tanvirUser.id,
      type: "application_status",
      title: "Application Accepted!",
      message: "Rahim Chowdhury has accepted Team Nexus's proposal for 'Chowdhury Grocers POS'. Work instructions have been issued.",
      link: `/tasks`,
      isRead: false,
    },
    {
      userId: armanUser.id,
      type: "merit_reward",
      title: "100 Merit Coins & 200 XP Awarded!",
      message:
        "Your contribution to the Green Earth Volunteer Portal has been verified and approved by the project owner. Congratulations!",
      link: `/profile`,
      isRead: true,
    },
  ]);

  // 13. Audit Log
  await db.insert(auditLogs).values([
    {
      userId: adminUser.id,
      action: "PLATFORM_INITIALIZATION",
      details: "SohayDesk community platform initialized with verified seed accounts and university partnerships.",
      ipAddress: "127.0.0.1",
    },
  ]);

  console.log("✅ SohayDesk Database successfully seeded with rich Bangladesh demo data!");
}
