import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { events, eventEnrollments, users } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await ensureDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const university = searchParams.get("university");
    const search = searchParams.get("q");

    let eventList = await db.select().from(events).orderBy(desc(events.createdAt));

    if (category && category !== "all") {
      eventList = eventList.filter((e) => e.category === category);
    }

    if (university && university !== "all") {
      eventList = eventList.filter((e) => e.university.toLowerCase().includes(university.toLowerCase()));
    }

    if (search && search.trim()) {
      const term = search.toLowerCase();
      eventList = eventList.filter(
        (e) =>
          e.title.toLowerCase().includes(term) ||
          e.description.toLowerCase().includes(term) ||
          e.location.toLowerCase().includes(term) ||
          e.university.toLowerCase().includes(term)
      );
    }

    // Check enrollment status for current user
    const currentUser = await getCurrentUser();
    let myEnrollmentEventIds: string[] = [];

    if (currentUser) {
      const enrollments = await db
        .select({ eventId: eventEnrollments.eventId })
        .from(eventEnrollments)
        .where(eq(eventEnrollments.userId, currentUser.id));

      myEnrollmentEventIds = enrollments.map((en) => en.eventId);
    }

    const eventsWithStatus = eventList.map((e) => ({
      ...e,
      isEnrolledByMe: myEnrollmentEventIds.includes(e.id),
    }));

    return NextResponse.json({ events: eventsWithStatus });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Please log in to enroll" }, { status: 401 });
    }

    const { eventId } = await req.json();
    if (!eventId) {
      return NextResponse.json({ error: "Event ID required" }, { status: 400 });
    }

    const found = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
    const event = found[0];
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Check if already enrolled
    const existing = await db
      .select()
      .from(eventEnrollments)
      .where(and(eq(eventEnrollments.eventId, eventId), eq(eventEnrollments.userId, currentUser.id)))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json({ error: "You are already enrolled in this event" }, { status: 400 });
    }

    if (event.enrolledSeats >= event.availableSeats) {
      return NextResponse.json({ error: "This event has reached maximum capacity" }, { status: 400 });
    }

    await db.insert(eventEnrollments).values({
      eventId,
      userId: currentUser.id,
      status: "confirmed",
    });

    await db
      .update(events)
      .set({ enrolledSeats: sql`${events.enrolledSeats} + 1` })
      .where(eq(events.id, eventId));

    return NextResponse.json({
      success: true,
      message: `Enrolled successfully for "${event.title}"! We look forward to seeing you there.`,
    });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
