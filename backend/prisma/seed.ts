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
  // Certaines se chevauchent (plusieurs coachs en parallèle) — c'est normal
  // Les réservations d'un même client respectent les règles (pas de conflit)
  //
  // Chevauchements volontaires :
  //   0 Yoga matinal  08:00-09:00  chevauche  1 Pilates matinal  08:30-09:20
  //   3 Cardio boxe   18:00-19:00  chevauche  4 Cross-training   18:30-19:45
  //  10 Tabata express 12:00-12:30  chevauche 11 Renfo dos        12:00-12:45
  const sessionData = [
    // Lundi 5 mai — matin : 2 séances en parallèle
    { title: "Yoga matinal", description: "Séance douce pour bien commencer la journée", dateTime: "2026-05-05T08:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 0 },
    { title: "Pilates matinal", description: "Renforcement musculaire en douceur", dateTime: "2026-05-05T08:30:00Z", duration: 50, maxParticipants: 12, coachIdx: 2 },
    // Lundi 5 mai — midi
    { title: "HIIT intense", description: "Entraînement haute intensité par intervalles", dateTime: "2026-05-05T12:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 1 },
    // Lundi 5 mai — soir : 2 séances en parallèle
    { title: "Cardio boxe", description: "Boxe fitness cardio sans contact", dateTime: "2026-05-05T18:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 3 },
    { title: "Cross-training", description: "Entraînement fonctionnel complet", dateTime: "2026-05-05T18:30:00Z", duration: 75, maxParticipants: 10, coachIdx: 1 },
    // Mardi 6 mai
    { title: "Stretching", description: "Étirements et mobilité articulaire", dateTime: "2026-05-06T09:00:00Z", duration: 30, maxParticipants: 8, coachIdx: 0 },
    { title: "Boxe débutant", description: "Initiation à la boxe fitness, sans contact", dateTime: "2026-05-06T14:00:00Z", duration: 60, maxParticipants: 3, coachIdx: 3 },
    { title: "Yoga avancé", description: "Postures avancées et flow dynamique", dateTime: "2026-05-06T18:00:00Z", duration: 60, maxParticipants: 8, coachIdx: 0 },
    // Mercredi 7 mai
    { title: "Yoga vinyasa", description: "Enchaînements fluides synchronisés avec la respiration", dateTime: "2026-05-07T08:00:00Z", duration: 75, maxParticipants: 8, coachIdx: 0 },
    { title: "Circuit training", description: "Ateliers en rotation, cardio et renforcement", dateTime: "2026-05-07T17:00:00Z", duration: 60, maxParticipants: 3, coachIdx: 1 },
    // Jeudi 8 mai — midi : 2 séances en parallèle
    { title: "Tabata express", description: "20s d'effort, 10s de repos — 30 min non-stop", dateTime: "2026-05-08T12:00:00Z", duration: 30, maxParticipants: 15, coachIdx: 1 },
    { title: "Renforcement dos", description: "Exercices ciblés pour le dos et la posture", dateTime: "2026-05-08T12:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 2 },
    // Vendredi 9 mai
    { title: "Pilates intermédiaire", description: "Renforcement profond et équilibre", dateTime: "2026-05-09T10:00:00Z", duration: 50, maxParticipants: 10, coachIdx: 2 },
    // Lundi 12 mai
    { title: "Yoga restauratif", description: "Récupération active et relaxation profonde", dateTime: "2026-05-12T08:00:00Z", duration: 60, maxParticipants: 8, coachIdx: 0 },
    { title: "HIIT & core", description: "HIIT combiné avec renforcement abdos et gainage", dateTime: "2026-05-12T18:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 1 },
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

  // Réservations — chaque client ne réserve jamais 2 séances qui se chevauchent
  //
  // Sophie (0) réserve : Yoga matinal(0), HIIT(2), Cardio boxe(3), Stretching(5), Yoga avancé(7), Tabata(10), Pilates inter(12), Yoga restauratif(13)
  //   → verra "Conflit horaire" sur : Pilates matinal(1), Cross-training(4), Renfo dos(11)
  //
  // Lucas (1) réserve : Pilates matinal(1), HIIT(2), Cross-training(4), Boxe débutant(6), Renfo dos(11), HIIT&core(14)
  //   → verra "Conflit horaire" sur : Yoga matinal(0), Cardio boxe(3), Tabata(10)
  const reservations: { clientIdx: number; sessionIdx: number; status?: string }[] = [
    // Sophie (0) — pas de chevauchement entre ses réservations
    { clientIdx: 0, sessionIdx: 0 },
    { clientIdx: 0, sessionIdx: 2 },
    { clientIdx: 0, sessionIdx: 3 },
    { clientIdx: 0, sessionIdx: 5 },
    { clientIdx: 0, sessionIdx: 7 },
    { clientIdx: 0, sessionIdx: 10 },
    { clientIdx: 0, sessionIdx: 12 },
    { clientIdx: 0, sessionIdx: 13 },

    // Lucas (1) — pas de chevauchement entre ses réservations
    { clientIdx: 1, sessionIdx: 1 },
    { clientIdx: 1, sessionIdx: 2 },
    { clientIdx: 1, sessionIdx: 4 },
    { clientIdx: 1, sessionIdx: 6 },
    { clientIdx: 1, sessionIdx: 11 },
    { clientIdx: 1, sessionIdx: 14 },

    // Camille (2)
    { clientIdx: 2, sessionIdx: 0 },
    { clientIdx: 2, sessionIdx: 3 },
    { clientIdx: 2, sessionIdx: 6 },
    { clientIdx: 2, sessionIdx: 7 },
    { clientIdx: 2, sessionIdx: 8 },
    { clientIdx: 2, sessionIdx: 12 },

    // Hugo (3)
    { clientIdx: 3, sessionIdx: 1 },
    { clientIdx: 3, sessionIdx: 2 },
    { clientIdx: 3, sessionIdx: 4 },
    { clientIdx: 3, sessionIdx: 5 },
    { clientIdx: 3, sessionIdx: 9 },
    { clientIdx: 3, sessionIdx: 13 },

    // Emma (4)
    { clientIdx: 4, sessionIdx: 0 },
    { clientIdx: 4, sessionIdx: 4 },
    { clientIdx: 4, sessionIdx: 6 },
    { clientIdx: 4, sessionIdx: 8 },
    { clientIdx: 4, sessionIdx: 9 },
    { clientIdx: 4, sessionIdx: 10 },
    { clientIdx: 4, sessionIdx: 14 },

    // Léa (5)
    { clientIdx: 5, sessionIdx: 1 },
    { clientIdx: 5, sessionIdx: 2 },
    { clientIdx: 5, sessionIdx: 7 },
    { clientIdx: 5, sessionIdx: 9 },
    { clientIdx: 5, sessionIdx: 11 },

    // Noah (6)
    { clientIdx: 6, sessionIdx: 2 },
    { clientIdx: 6, sessionIdx: 3 },
    { clientIdx: 6, sessionIdx: 5 },
    { clientIdx: 6, sessionIdx: 8 },
    { clientIdx: 6, sessionIdx: 10 },
    { clientIdx: 6, sessionIdx: 12 },

    // 1 réservation annulée
    { clientIdx: 5, sessionIdx: 0, status: "CANCELLED" },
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

  console.log("Seed completed: 1 admin, 4 coachs, 7 clients, " + sessions.length + " séances, " + reservations.length + " réservations");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
