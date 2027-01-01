// src/lib/roles.ts
export const signupRoles = ["general_user", "university_student", "professional"] as const;
export const communityRoles = [...signupRoles, "collaborator", "faculty", "alumni"] as const;
export const staffRoles = ["moderator", "staff_associate", "super_moderator"] as const;

export type SignupRole = typeof signupRoles[number];
export type CommunityRole = typeof communityRoles[number];
export type StaffRole = typeof staffRoles[number];
export type AccessRole = CommunityRole | StaffRole | "admin";

export const roleLabels: Record<AccessRole, string> = {
  general_user: "General Member",
  university_student: "University Student",
  professional: "Professional",
  collaborator: "Collaborator",
  faculty: "Faculty",
  alumni: "Alumni",
  moderator: "Moderator",
  staff_associate: "Staff Associate",
  super_moderator: "Super Moderator",
  admin: "Administrator",
};

export const roleLabel = (role: string | null | undefined) =>
  roleLabels[role as AccessRole] ?? "Member";

export const isCommunityRole = (role: unknown): role is CommunityRole =>
  communityRoles.includes(role as CommunityRole);

export const isStaffRole = (role: unknown): role is StaffRole =>
  staffRoles.includes(role as StaffRole);

export const canReviewRoles = (role: unknown) =>
  role === "admin" || isStaffRole(role);

export const canModeratePosts = (role: unknown) =>
  role === "admin" || role === "super_moderator" || role === "moderator";

export const canAssignRoles = (role: unknown) =>
  role === "admin" || role === "super_moderator";

export const canReviewEvents = canAssignRoles;

function canReviewTarget(actor: unknown, target: unknown) {
  return canReviewRoles(actor) && isCommunityRole(target);
}

export function canAssignTarget(actor: unknown, current: unknown, next: unknown) {
  if (!canAssignRoles(actor) || current === "admin" || next === "admin") return false;
  if (!(isCommunityRole(current) || isStaffRole(current))) return false;
  if (
    actor === "super_moderator" &&
    (current === "super_moderator" || next === "super_moderator")
  ) {
    return false;
  }
  return isStaffRole(next) || (next === "restore" && isStaffRole(current));
}

export function requiresUniversityCard(role: CommunityRole) {
  return role === "university_student" || role === "alumni";
}

export const roleDescriptions: Record<AccessRole, string> = {
  general_user: "Browse the community, publish requests, discuss and collaborate.",
  university_student: "Discover campus events, teams, skill programs and student opportunities.",
  professional: "Find projects, share professional expertise and collaborate with students.",
  collaborator: "Connect with university teams and help deliver community projects.",
  faculty: "Connect with students, share academic expertise and discover campus activities.",
  alumni: "Connect with your university community, mentor and discover projects.",
  moderator: "Review community posts and verify ordinary member role applications.",
  staff_associate: "Review member identity and role applications; no full administration access.",
  super_moderator: "Review posts, identities and events; appoint or remove moderators and staff associates.",
  admin: "Manage the platform, event review, community moderation and access appointments.",
};