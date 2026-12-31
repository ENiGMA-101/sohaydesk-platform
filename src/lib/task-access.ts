import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { taskContributions, teams } from "@/db/schema";

/** True when the user is doing the work: a listed participant, the individual assignee, or the team leader. */
export async function isTaskParticipant(
  task: { id: string; assignedToType: string; assigneeId: string },
  userId: string
): Promise<boolean> {
  if (task.assignedToType === "individual") return task.assigneeId === userId;

  const [member] = await db
    .select({ id: taskContributions.id })
    .from(taskContributions)
    .where(and(eq(taskContributions.taskId, task.id), eq(taskContributions.userId, userId)))
    .limit(1);
  if (member) return true;

  const [team] = await db.select({ leaderId: teams.leaderId }).from(teams).where(eq(teams.id, task.assigneeId)).limit(1);
  return team?.leaderId === userId;
}
