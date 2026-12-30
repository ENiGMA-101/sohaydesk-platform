import { pgTable, text, timestamp, uuid, integer, boolean, numeric, jsonb } from "drizzle-orm/pg-core";

// 1. Users Table
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("general_user"), // 'general_user' | 'university_student' | 'professional' | 'admin'
  isEmailVerified: boolean("is_email_verified").default(true).notNull(),
  avatarUrl: text("avatar_url"),
  coverUrl: text("cover_url"),
  headline: text("headline"),
  bio: text("bio"),
  location: text("location").default("Dhaka, Bangladesh"),
  university: text("university"), // e.g. "Bangladesh University of Engineering and Technology (BUET)"
  department: text("department"), // e.g. "Computer Science & Engineering"
  batch: text("batch"), // e.g. "2021" or "Batch 21"
  studentId: text("student_id"),
  isStudentVerified: boolean("is_student_verified").default(false),
  availability: text("availability").default("available_for_work").notNull(), // 'available_for_work' | 'available_for_volunteering' | 'available_for_team' | 'busy' | 'unavailable'
  cvUrl: text("cv_url"),
  cvVisibility: text("cv_visibility").default("application_only").notNull(), // 'private' | 'application_only' | 'public'
  githubUrl: text("github_url"),
  linkedinUrl: text("linkedin_url"),
  portfolioUrl: text("portfolio_url"),
  meritCoins: integer("merit_coins").default(0).notNull(),
  xp: integer("xp").default(0).notNull(),
  rank: text("rank").default("Newbie").notNull(), // 'Newbie' | 'Contributor' | 'Skilled Contributor' | 'Advanced Contributor' | 'Elite Contributor'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 2. Skills Table
export const skills = pgTable("skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  category: text("category").notNull().default("Technical"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 3. User Skills Junction
export const userSkills = pgTable("user_skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  skillName: text("skill_name").notNull(),
  proficiencyLevel: text("proficiency_level").default("intermediate").notNull(), // 'beginner' | 'intermediate' | 'expert'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 4. Community Posts Table (Help, Forum, Achievement)
export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  category: text("category").notNull(), // 'help' | 'forum' | 'achievement'
  status: text("status").default("approved").notNull(), // 'draft' | 'pending' | 'approved' | 'changes_requested' | 'rejected' | 'archived'
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").default("Bangladesh"),
  upvotes: integer("upvotes").default(0).notNull(),
  downvotes: integer("downvotes").default(0).notNull(),
  viewsCount: integer("views_count").default(0).notNull(),
  // Help post specific attributes:
  paidType: text("paid_type").default("unpaid"), // 'paid' | 'unpaid'
  budget: text("budget"), // e.g. "BDT 8,000" or "Unpaid / Volunteer"
  applicationPreference: text("application_preference").default("either"), // 'individual' | 'team' | 'either'
  deadline: text("deadline"),
  requiredSkills: jsonb("required_skills").$type<string[]>().default([]),
  // Achievement specific:
  isVerified: boolean("is_verified").default(false),
  achievementProofUrl: text("achievement_proof_url"),
  mediaUrl: text("media_url"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 5. Post Votes Table (one vote per user per post)
export const postVotes = pgTable("post_votes", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  voteType: text("vote_type").notNull(), // 'up' | 'down'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 6. Forum Answers / Structured Replies
export const forumAnswers = pgTable("forum_answers", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  content: text("content").notNull(),
  isAcceptedSolution: boolean("is_accepted_solution").default(false),
  upvotes: integer("upvotes").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 7. Teams Table (Cross-University Teams)
export const teams = pgTable("teams", {
  id: uuid("id").defaultRandom().primaryKey(),
  leaderId: uuid("leader_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  description: text("description").notNull(),
  specialization: text("specialization").notNull(), // e.g. "Fullstack & AI Web Applications", "Robotics & IoT"
  requiredSkills: jsonb("required_skills").$type<string[]>().default([]),
  maxMembers: integer("max_members").default(6).notNull(),
  availabilityStatus: text("availability_status").default("open").notNull(), // 'open' | 'busy' | 'closed'
  reputationScore: integer("reputation_score").default(100).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 8. Team Members Table
export const teamMembers = pgTable("team_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  teamId: uuid("team_id").references(() => teams.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  roleTitle: text("role_title").notNull().default("Contributor"), // e.g. "Backend Lead", "UI/UX Designer"
  isActive: boolean("is_active").default(true).notNull(),
  joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
});

// 9. Team Invitations Table
export const teamInvitations = pgTable("team_invitations", {
  id: uuid("id").defaultRandom().primaryKey(),
  teamId: uuid("team_id").references(() => teams.id, { onDelete: "cascade" }).notNull(),
  inviterId: uuid("inviter_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  inviteeId: uuid("invitee_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  roleOffered: text("role_offered").notNull().default("Team Member"),
  status: text("status").default("pending").notNull(), // 'pending' | 'accepted' | 'rejected' | 'expired'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 10. Work Applications Table
export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  applicantType: text("applicant_type").notNull(), // 'individual' | 'team'
  applicantId: uuid("applicant_id").notNull(), // user_id or team_id
  submittedByUserId: uuid("submitted_by_user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  proposal: text("proposal").notNull(),
  estimatedDuration: text("estimated_duration").notNull(), // e.g. "5 days"
  proposedPrice: text("proposed_price"), // e.g. "BDT 6,000" or "Volunteer"
  cvAuthorized: boolean("cv_authorized").default(true).notNull(),
  status: text("status").default("pending").notNull(), // 'pending' | 'accepted' | 'rejected'
  participantsSnapshot: jsonb("participants_snapshot").$type<any[]>().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 11. Tasks Table (Work Lifecycle)
export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  applicationId: uuid("application_id").references(() => applications.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  assignedToType: text("assigned_to_type").notNull(), // 'individual' | 'team'
  assigneeId: uuid("assignee_id").notNull(), // userId or teamId
  status: text("status").default("assigned").notNull(), // 'assigned' | 'in_progress' | 'submitted' | 'completed' | 'disputed' | 'cancelled'
  workInstructions: text("work_instructions"),
  submissionNotes: text("submission_notes"),
  submissionLinks: text("submission_links"),
  revisionNotes: text("revision_notes"),
  disputeReason: text("dispute_reason"),
  meritCoinsRewarded: integer("merit_coins_rewarded").default(0).notNull(),
  xpRewarded: integer("xp_rewarded").default(0).notNull(),
  verifiedByOwnerAt: timestamp("verified_by_owner_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 12. Task Contributions Table (Individual breakdown for team projects)
export const taskContributions = pgTable("task_contributions", {
  id: uuid("id").defaultRandom().primaryKey(),
  taskId: uuid("task_id").references(() => tasks.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  rolePerformed: text("role_performed").notNull(),
  contributionPercentage: integer("contribution_percentage").default(100).notNull(),
  evidenceText: text("evidence_text"),
  evidenceUrl: text("evidence_url"),
  verified: boolean("verified").default(false).notNull(),
  meritCoins: integer("merit_coins").default(0).notNull(),
  xp: integer("xp").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 13. Reward Transactions Ledger
export const rewardTransactions = pgTable("reward_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  taskId: uuid("task_id").references(() => tasks.id, { onDelete: "set null" }),
  amountCoins: integer("amount_coins").default(0).notNull(),
  amountXp: integer("amount_xp").default(0).notNull(),
  reason: text("reason").notNull(),
  transactionType: text("transaction_type").notNull(), // 'task_completion' | 'admin_award' | 'event_milestone'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 14. University Events Table
export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  coverImage: text("cover_image"),
  university: text("university").notNull(),
  organizer: text("organizer").notNull(),
  category: text("category").notNull(), // 'hackathon' | 'programming' | 'seminar' | 'conference' | 'workshop' | 'career_fair' | 'business' | 'sports' | 'cultural' | 'volunteering'
  description: text("description").notNull(),
  location: text("location").notNull(),
  eventDate: text("event_date").notNull(),
  registrationDeadline: text("registration_deadline").notNull(),
  availableSeats: integer("available_seats").default(100).notNull(),
  enrolledSeats: integer("enrolled_seats").default(0).notNull(),
  eligibility: text("eligibility").default("All university students in Bangladesh"),
  registrationFee: text("registration_fee").default("Free"),
  isFree: boolean("is_free").default(true).notNull(),
  officialLink: text("official_link"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 15. Event Enrollments Table
export const eventEnrollments = pgTable("event_enrollments", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id").references(() => events.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  status: text("status").default("confirmed").notNull(), // 'confirmed' | 'waitlist' | 'attended'
  enrolledAt: timestamp("enrolled_at", { withTimezone: true }).defaultNow().notNull(),
});

// 16. Skill and Certificate Programs Table
export const skillPrograms = pgTable("skill_programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  provider: text("provider").notNull(), // e.g. "SohayDesk Academy & BUET CSE Club", "Bangladesh Open Source Network"
  category: text("category").notNull(), // 'Programming' | 'Artificial Intelligence' | 'Data Science' | 'Digital Marketing' | 'Graphic Design' | 'Business Management' | 'Research' | 'Communication'
  description: text("description").notNull(),
  duration: text("duration").notNull(), // e.g. "6 Weeks"
  fee: text("fee").default("Free / Merit Based"),
  certificateDetails: text("certificate_details").notNull(),
  isVerified: boolean("is_verified").default(true).notNull(),
  enrollmentLink: text("enrollment_link"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 17. User Certificates Table
export const certificates = pgTable("certificates", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  programId: uuid("program_id").references(() => skillPrograms.id, { onDelete: "set null" }),
  certificateCode: text("certificate_code").notNull().unique(),
  title: text("title").notNull(),
  provider: text("provider").notNull(),
  issueDate: text("issue_date").notNull(),
  isVerified: boolean("is_verified").default(true).notNull(),
  certificateUrl: text("certificate_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 18. Collaboration Partners Table
export const collaborationPartners = pgTable("collaboration_partners", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  description: text("description").notNull(),
  websiteUrl: text("website_url"),
  facebookUrl: text("facebook_url"),
  category: text("category").notNull(), // 'university' | 'student_club' | 'community_org' | 'training_institution' | 'corporate_partner'
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 19. Notifications Table
export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  type: text("type").notNull(), // 'post_approval' | 'team_invitation' | 'new_application' | 'application_status' | 'task_update' | 'merit_reward' | 'rank_up' | 'event_reminder' | 'system'
  title: text("title").notNull(),
  message: text("message").notNull(),
  link: text("link"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 20. Reports Table
export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  targetType: text("target_type").notNull(), // 'post' | 'user' | 'team' | 'task'
  targetId: text("target_id").notNull(),
  reason: text("reason").notNull(),
  details: text("details"),
  status: text("status").default("pending").notNull(), // 'pending' | 'resolved' | 'dismissed'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 21. Audit Logs Table
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id"),
  action: text("action").notNull(),
  details: text("details").notNull(),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
