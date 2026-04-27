import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  // Rôles
  const [adminRole, coachRole, clientRole] = await Promise.all([
    prisma.role.upsert({ where: { name: "ADMIN" }, update: {}, create: { name: "ADMIN" } }),
    prisma.role.upsert({ where: { name: "COACH" }, update: {}, create: { name: "COACH" } }),
    prisma.role.upsert({ where: { name: "CLIENT" }, update: {}, create: { name: "CLIENT" } }),
  ]);

  // Admin
  await prisma.appUser.upsert({
    where: { email: "admin@sportify.fr" },
    update: {},
    create: {
      email: "admin@sportify.fr",
      password: hashedPassword,
      firstName: "Sportify",
      lastName: "Admin",
      roleId: adminRole.id,
    },
  });

  // Coachs
  const coachData = [
    { email: "marie.dupont@sportify.fr", firstName: "Marie", lastName: "Dupont", specialty: "Yoga" },
    { email: "lucas.martin@sportify.fr", firstName: "Lucas", lastName: "Martin", specialty: "HIIT / Cross-training" },
    { email: "claire.petit@sportify.fr", firstName: "Claire", lastName: "Petit", specialty: "Pilates" },
    { email: "david.roux@sportify.fr", firstName: "David", lastName: "Roux", specialty: "Boxe fitness" },
  ];

  const coaches = [];
  for (const c of coachData) {
    const user = await prisma.appUser.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        password: hashedPassword,
        firstName: c.firstName,
        lastName: c.lastName,
        roleId: coachRole.id,
      },
    });
    const coach = await prisma.coach.upsert({
      where: { appUserId: user.id },
      update: {},
      create: { appUserId: user.id, specialty: c.specialty },
    });
    coaches.push(coach);
  }

  // Clients
  const clientData = [
    { email: "sophie.martin@mail.fr", firstName: "Sophie", lastName: "Martin" },
    { email: "lucas.bernard@mail.fr", firstName: "Lucas", lastName: "Bernard" },
    { email: "camille.petit@mail.fr", firstName: "Camille", lastName: "Petit" },
    { email: "hugo.dubois@mail.fr", firstName: "Hugo", lastName: "Dubois" },
    { email: "emma.laurent@mail.fr", firstName: "Emma", lastName: "Laurent" },
    { email: "lea.moreau@mail.fr", firstName: "Léa", lastName: "Moreau" },
    { email: "noah.garcia@mail.fr", firstName: "Noah", lastName: "Garcia" },
  ];

  const clients = [];
  for (const c of clientData) {
    const user = await prisma.appUser.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        password: hashedPassword,
        firstName: c.firstName,
        lastName: c.lastName,
        roleId: clientRole.id,
      },
    });
    clients.push(user);
  }

  // Séances (dates futures)
  const sessionData = [
    { title: "Yoga matinal", description: "Séance douce pour bien commencer la journée", dateTime: "2026-05-05T08:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 0 },
    { title: "HIIT intense", description: "Entraînement haute intensité par intervalles", dateTime: "2026-05-05T18:30:00Z", duration: 45, maxParticipants: 10, coachIdx: 1 },
    { title: "Pilates débutant", description: "Renforcement musculaire en douceur", dateTime: "2026-05-06T12:00:00Z", duration: 50, maxParticipants: 12, coachIdx: 2 },
    { title: "Cardio boxe", description: "Boxe fitness cardio sans contact", dateTime: "2026-05-06T19:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 3 },
    { title: "Stretching", description: "Étirements et mobilité articulaire", dateTime: "2026-05-07T09:30:00Z", duration: 30, maxParticipants: 8, coachIdx: 0 },
    { title: "Cross-training", description: "Entraînement fonctionnel complet", dateTime: "2026-05-07T18:00:00Z", duration: 75, maxParticipants: 10, coachIdx: 1 },
    { title: "Yoga avancé", description: "Postures avancées et flow dynamique", dateTime: "2026-05-08T18:00:00Z", duration: 60, maxParticipants: 8, coachIdx: 0 },
    { title: "Yoga vinyasa", description: "Enchaînements fluides synchronisés avec la respiration", dateTime: "2026-05-09T08:00:00Z", duration: 75, maxParticipants: 8, coachIdx: 0 },
  ];

  const sessions = [];
  for (const s of sessionData) {
    const session = await prisma.session.create({
      data: {
        title: s.title,
        description: s.description,
        dateTime: new Date(s.dateTime),
        duration: s.duration,
        maxParticipants: s.maxParticipants,
        coachId: coaches[s.coachIdx].id,
      },
    });
    sessions.push(session);
  }

  // Réservations (pour remplir les séances)
  const reservations = [
    // Yoga matinal : 3 inscrits
    { clientIdx: 0, sessionIdx: 0 },
    { clientIdx: 1, sessionIdx: 0 },
    { clientIdx: 2, sessionIdx: 0 },
    // HIIT intense : complet (7 inscrits sur les clients dispo + on met ce qu'on peut)
    { clientIdx: 0, sessionIdx: 1 },
    { clientIdx: 1, sessionIdx: 1 },
    { clientIdx: 2, sessionIdx: 1 },
    { clientIdx: 3, sessionIdx: 1 },
    { clientIdx: 4, sessionIdx: 1 },
    { clientIdx: 5, sessionIdx: 1 },
    { clientIdx: 6, sessionIdx: 1 },
    // Pilates débutant : 4 inscrits
    { clientIdx: 0, sessionIdx: 2 },
    { clientIdx: 3, sessionIdx: 2 },
    { clientIdx: 4, sessionIdx: 2 },
    { clientIdx: 5, sessionIdx: 2 },
    // Cardio boxe : 6 inscrits
    { clientIdx: 1, sessionIdx: 3 },
    { clientIdx: 2, sessionIdx: 3 },
    { clientIdx: 3, sessionIdx: 3 },
    { clientIdx: 4, sessionIdx: 3 },
    { clientIdx: 5, sessionIdx: 3 },
    { clientIdx: 6, sessionIdx: 3 },
    // Stretching : 2 inscrits
    { clientIdx: 0, sessionIdx: 4 },
    { clientIdx: 4, sessionIdx: 4 },
    // Cross-training : 5 inscrits
    { clientIdx: 1, sessionIdx: 5 },
    { clientIdx: 2, sessionIdx: 5 },
    { clientIdx: 3, sessionIdx: 5 },
    { clientIdx: 5, sessionIdx: 5 },
    { clientIdx: 6, sessionIdx: 5 },
    // Yoga avancé : 3 inscrits
    { clientIdx: 0, sessionIdx: 6 },
    { clientIdx: 2, sessionIdx: 6 },
    { clientIdx: 4, sessionIdx: 6 },
    // 1 réservation annulée
    { clientIdx: 3, sessionIdx: 3, status: "CANCELLED" },
  ];

  for (const r of reservations) {
    await prisma.reservation.upsert({
      where: {
        appUserId_sessionId: {
          appUserId: clients[r.clientIdx].id,
          sessionId: sessions[r.sessionIdx].id,
        },
      },
      update: {},
      create: {
        appUserId: clients[r.clientIdx].id,
        sessionId: sessions[r.sessionIdx].id,
        status: r.status || "CONFIRMED",
      },
    });
  }

  console.log("Seed completed: 1 admin, 4 coachs, 7 clients, 8 séances, " + reservations.length + " réservations");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
