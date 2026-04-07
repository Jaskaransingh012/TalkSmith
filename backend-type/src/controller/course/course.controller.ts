import { prisma } from "../../lib/prisma";

export async function enrollInCourse(userId: string, courseId: string) {
  return prisma.courseProgress.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId },
    update: {}, // Already enrolled — no-op
  });
}


// ── Mark a module as completed ──
export async function completeModule(
  userId: string,
  moduleId: string,
  courseId: string,
  meta?: Record<string, unknown>
) {
  return prisma.$transaction(async (tx) => {
    // Update module progress
    await tx.moduleProgress.upsert({
      where: { userId_moduleId: { userId, moduleId } },
      create: { userId, moduleId, status: 'completed', completedAt: new Date(), meta },
      update: { status: 'completed', completedAt: new Date(), meta },
    });
 
    // Update course progress
    const progress = await tx.courseProgress.findUniqueOrThrow({
      where: { userId_courseId: { userId, courseId } },
    });
 
    const completedSet = new Set([...progress.completedModules, moduleId]);
 
    const course = await tx.course.findUniqueOrThrow({
      where: { id: courseId },
      select: { totalModules: true },
    });
 
    const percent = (completedSet.size / course.totalModules) * 100;
 
    await tx.courseProgress.update({
      where: { userId_courseId: { userId, courseId } },
      data: {
        completedModules: Array.from(completedSet),
        percentComplete: percent,
        completedAt: percent >= 100 ? new Date() : null,
      },
    });
 
    return { percent, completed: percent >= 100 };
  });
}
 
// ── Get course list with user progress ──
export async function getCourses(
  userId: string,
  filters: { language?: string; difficulty?: string } = {}
) {
  const [courses, userProgress] = await Promise.all([
    prisma.course.findMany({
      where: { isPublished: true, ...filters },
      orderBy: { studentsEnrolled: 'desc' },
    }),
    prisma.courseProgress.findMany({
      where: { userId },
      select: { courseId: true, percentComplete: true, completedAt: true },
    }),
  ]);
 
  const progressMap = new Map(userProgress.map((p) => [p.courseId, p]));
 
  return courses.map((c) => ({
    ...c,
    progress: progressMap.get(c.id) ?? null,
  }));
}

export async function getAllCourses() {
    return prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { studentsEnrolled: 'desc' },
    });
}