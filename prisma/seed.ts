// npx prisma db seed
// Wipes the database and fills it with test accounts and starting data.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedRooms, seedSessions, seedTasks } from "./seed-data";

const prisma = new PrismaClient();

const daysFromNow = (d: number, hour = 16) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  date.setHours(hour, 0, 0, 0);
  return date;
};

async function main() {
  // On Vercel builds (SEED_ON_BUILD=1) only seed an empty database,
  // so a redeploy never wipes accounts or data made during the demo.
  if (process.env.SEED_ON_BUILD === "1" && (await prisma.user.count()) > 0) {
    console.log("🌱 database already has data, skipping seed");
    return;
  }
  console.log("🧹 clearing old data...");
  await prisma.review.deleteMany();
  await prisma.focusSession.deleteMany();
  await prisma.task.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  console.log("👤 creating users (passwords are bcrypt hashed)...");
  const hash = (pw: string) => bcrypt.hash(pw, 10);
  const admin = await prisma.user.create({
    data: { name: "Admin Chai", email: "admin@test.com", passwordHash: await hash("Admin@123"), role: "ADMIN" },
  });
  const curator = await prisma.user.create({
    data: { name: "Curator Kahwa", email: "curator@test.com", passwordHash: await hash("Curator@123"), role: "CURATOR" },
  });
  const user = await prisma.user.create({
    data: { name: "Test User", email: "user@test.com", passwordHash: await hash("User@123"), role: "USER" },
  });
  // a second normal user, so we can show that user A can't open user B's tasks
  const sara = await prisma.user.create({
    data: { name: "Sara", email: "sara@test.com", passwordHash: await hash("User@123"), role: "USER" },
  });

  console.log("🏠 creating rooms...");
  const roomBySlug: Record<string, string> = {};
  for (const [i, r] of seedRooms.entries()) {
    const room = await prisma.room.create({
      data: {
        slug: r.id,
        name: r.name,
        emoji: r.emoji,
        tagline: r.tagline,
        description: r.description,
        category: r.category,
        focusMinutes: r.focusMinutes,
        breakMinutes: r.breakMinutes,
        longBreakMinutes: r.longBreakMinutes,
        intensity: r.intensity,
        sounds: r.sounds,
        bestFor: r.bestFor,
        image: r.image,
        status: "APPROVED",
        curatorId: i < 6 ? curator.id : admin.id, // the curator made the first 6 rooms
      },
    });
    roomBySlug[r.id] = room.id;
  }
  // two rooms the curator submitted that the admin hasn't approved yet
  await prisma.room.create({
    data: {
      slug: "exam-hall-silence",
      name: "Exam Hall Silence",
      emoji: "📝",
      tagline: "Practice like it's the real paper.",
      description: "Rows of desks, a strict invigilator and a wall clock you can hear. Timed blocks to practise past papers under real exam pressure.",
      category: "Study",
      focusMinutes: 60,
      breakMinutes: 10,
      longBreakMinutes: 20,
      intensity: 3,
      sounds: ["Wall clock", "Paper rustle"],
      bestFor: ["Past papers", "Mock exams"],
      image: "/rooms/library-silence.webp",
      status: "PENDING",
      curatorId: curator.id,
    },
  });
  await prisma.room.create({
    data: {
      slug: "lab-report-grind",
      name: "Lab Report Grind",
      emoji: "🧪",
      tagline: "Results, discussion, conclusion. Go.",
      description: "Fluorescent lights and the hum of the lab. Medium-length blocks for turning messy lab notes into a clean report.",
      category: "Deep Work",
      focusMinutes: 40,
      breakMinutes: 8,
      longBreakMinutes: 20,
      intensity: 2,
      sounds: ["Lab hum", "Keyboard"],
      bestFor: ["Lab reports", "Writing"],
      image: "/rooms/cyber-lab.webp",
      status: "PENDING",
      curatorId: curator.id,
    },
  });

  console.log("✅ creating tasks...");
  const taskByKey: Record<string, string> = {};
  for (const [i, t] of seedTasks.entries()) {
    const task = await prisma.task.create({
      data: {
        title: t.title,
        tag: t.tag,
        priority: t.priority,
        estimatedPomodoros: t.estimatedPomodoros,
        completedPomodoros: t.completedPomodoros,
        done: t.done,
        dueDate: "dueDate" in t ? daysFromNow(i + 2) : null,
        userId: user.id,
      },
    });
    taskByKey[t.title] = task.id;
  }
  const saraTasks = [
    { title: "Sara's private diary notes", tag: "Personal", priority: "low", estimatedPomodoros: 1 },
    { title: "Prepare DB lab viva", tag: "Study", priority: "high", estimatedPomodoros: 3 },
    { title: "Design poster for society", tag: "Project", priority: "medium", estimatedPomodoros: 2 },
  ];
  for (const t of saraTasks) await prisma.task.create({ data: { ...t, userId: sara.id } });

  console.log("🍅 creating focus sessions...");
  for (const [i, s] of seedSessions.entries()) {
    await prisma.focusSession.create({
      data: {
        minutes: s.minutes,
        completedAt: daysFromNow(-(6 - Math.min(i, 6)), 10 + i),
        userId: user.id,
        roomId: roomBySlug[s.roomId],
        taskId: s.taskTitle ? taskByKey[s.taskTitle] ?? null : null,
      },
    });
  }
  for (const [i, slug] of ["library-silence", "campus-lawn", "lofi-bedroom"].entries()) {
    await prisma.focusSession.create({
      data: { minutes: 25, completedAt: daysFromNow(-i, 11), userId: sara.id, roomId: roomBySlug[slug] },
    });
  }

  console.log("⭐ creating reviews...");
  const reviews = [
    { u: user, slug: "lofi-bedroom", rating: 5, comment: "My go-to room for OS revision. The cat purring is elite." },
    { u: user, slug: "code-cave", rating: 4, comment: "52/17 is long but I got so much done." },
    { u: sara, slug: "library-silence", rating: 5, comment: "Feels like the real library, minus the AC fighting." },
    { u: sara, slug: "ammi-watching", rating: 4, comment: "Weirdly motivating. I kept my phone away!" },
    { u: user, slug: "chai-dhaba", rating: 5, comment: "Perfect for emails and small tasks." },
    { u: sara, slug: "rainy-lahore", rating: 5, comment: "Rain + chai = focus. Simple." },
  ];
  for (const r of reviews) {
    await prisma.review.create({
      data: { rating: r.rating, comment: r.comment, userId: r.u.id, roomId: roomBySlug[r.slug] },
    });
  }

  console.log("💾 saving favourite rooms (many-to-many)...");
  await prisma.user.update({
    where: { id: user.id },
    data: { savedRooms: { connect: ["lofi-bedroom", "code-cave", "rainy-lahore"].map((s) => ({ id: roomBySlug[s] })) } },
  });
  await prisma.user.update({
    where: { id: sara.id },
    data: { savedRooms: { connect: ["library-silence", "ammi-watching"].map((s) => ({ id: roomBySlug[s] })) } },
  });

  const counts = await Promise.all([
    prisma.user.count(),
    prisma.room.count(),
    prisma.task.count(),
    prisma.focusSession.count(),
    prisma.review.count(),
  ]);
  console.log(`🌱 done: ${counts[0]} users, ${counts[1]} rooms, ${counts[2]} tasks, ${counts[3]} sessions, ${counts[4]} reviews`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
