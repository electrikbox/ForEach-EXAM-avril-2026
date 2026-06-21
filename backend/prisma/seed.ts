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
    // Lundi 22 juin — matin : 2 séances en parallèle
    { title: "Yoga matinal", description: "Séance douce pour bien commencer la journée", dateTime: "2026-06-22T08:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 0 },
    { title: "Pilates matinal", description: "Renforcement musculaire en douceur", dateTime: "2026-06-22T08:30:00Z", duration: 50, maxParticipants: 12, coachIdx: 2 },
    // Lundi 22 juin — midi
    { title: "HIIT intense", description: "Entraînement haute intensité par intervalles", dateTime: "2026-06-22T12:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 1 },
    // Lundi 22 juin — soir : 2 séances en parallèle
    { title: "Cardio boxe", description: "Boxe fitness cardio sans contact", dateTime: "2026-06-22T18:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 3 },
    { title: "Cross-training", description: "Entraînement fonctionnel complet", dateTime: "2026-06-22T18:30:00Z", duration: 75, maxParticipants: 10, coachIdx: 1 },
    // Mardi 23 juin
    { title: "Stretching", description: "Étirements et mobilité articulaire", dateTime: "2026-06-23T09:00:00Z", duration: 30, maxParticipants: 8, coachIdx: 0 },
    { title: "Boxe débutant", description: "Initiation à la boxe fitness, sans contact", dateTime: "2026-06-23T14:00:00Z", duration: 60, maxParticipants: 3, coachIdx: 3 },
    { title: "Yoga avancé", description: "Postures avancées et flow dynamique", dateTime: "2026-06-23T18:00:00Z", duration: 60, maxParticipants: 8, coachIdx: 0 },
    // Mercredi 24 juin
    { title: "Yoga vinyasa", description: "Enchaînements fluides synchronisés avec la respiration", dateTime: "2026-06-24T08:00:00Z", duration: 75, maxParticipants: 8, coachIdx: 0 },
    { title: "Circuit training", description: "Ateliers en rotation, cardio et renforcement", dateTime: "2026-06-24T17:00:00Z", duration: 60, maxParticipants: 3, coachIdx: 1 },
    // Jeudi 25 juin — midi : 2 séances en parallèle
    { title: "Tabata express", description: "20s d'effort, 10s de repos — 30 min non-stop", dateTime: "2026-06-25T12:00:00Z", duration: 30, maxParticipants: 15, coachIdx: 1 },
    { title: "Renforcement dos", description: "Exercices ciblés pour le dos et la posture", dateTime: "2026-06-25T12:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 2 },
    // Vendredi 26 juin
    { title: "Pilates intermédiaire", description: "Renforcement profond et équilibre", dateTime: "2026-06-26T10:00:00Z", duration: 50, maxParticipants: 10, coachIdx: 2 },
    { title: "Cardio kick", description: "Mélange de cardio et de techniques de kick-boxing", dateTime: "2026-06-26T18:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 3 },
    // Lundi 29 juin
    { title: "Yoga restauratif", description: "Récupération active et relaxation profonde", dateTime: "2026-06-29T08:00:00Z", duration: 60, maxParticipants: 8, coachIdx: 0 },
    { title: "HIIT & core", description: "HIIT combiné avec renforcement abdos et gainage", dateTime: "2026-06-29T12:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 1 },
    { title: "Pilates avancé", description: "Exercices exigeants pour les pratiquants confirmés", dateTime: "2026-06-29T18:00:00Z", duration: 60, maxParticipants: 8, coachIdx: 2 },
    // Mardi 30 juin
    { title: "Yoga flow", description: "Enchaînements dynamiques pour gagner en fluidité", dateTime: "2026-06-30T08:00:00Z", duration: 60, maxParticipants: 10, coachIdx: 0 },
    { title: "Full body HIIT", description: "Travail complet du corps en haute intensité", dateTime: "2026-06-30T12:00:00Z", duration: 45, maxParticipants: 12, coachIdx: 1 },
    { title: "Boxe confirmé", description: "Perfectionnement des techniques de boxe fitness", dateTime: "2026-06-30T18:00:00Z", duration: 75, maxParticipants: 8, coachIdx: 3 },
    // Mercredi 1 juillet — 2 en parallèle le matin
    { title: "Stretching profond", description: "Étirements longs tenus pour la souplesse", dateTime: "2026-07-01T08:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 0 },
    { title: "Renfo haut du corps", description: "Bras, épaules, pectoraux et dos", dateTime: "2026-07-01T08:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 1 },
    { title: "Pilates & ballon", description: "Renforcement avec Swiss ball", dateTime: "2026-07-01T14:00:00Z", duration: 50, maxParticipants: 8, coachIdx: 2 },
    { title: "Shadow boxing", description: "Travail de frappe dans le vide, endurance et cardio", dateTime: "2026-07-01T18:00:00Z", duration: 45, maxParticipants: 10, coachIdx: 3 },
    // Jeudi 2 juillet
    { title: "Yoga yin", description: "Postures au sol tenues longtemps, relaxation profonde", dateTime: "2026-07-02T08:00:00Z", duration: 75, maxParticipants: 8, coachIdx: 0 },
    { title: "Abdos express", description: "20 minutes ciblées sur la sangle abdominale", dateTime: "2026-07-02T12:00:00Z", duration: 20, maxParticipants: 15, coachIdx: 1 },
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
  // Index des séances :
  //  0  Yoga matinal       22juin 08:00   chevauche 1
  //  1  Pilates matinal    22juin 08:30   chevauche 0
  //  2  HIIT intense       22juin 12:00
  //  3  Cardio boxe        22juin 18:00   chevauche 4
  //  4  Cross-training     22juin 18:30   chevauche 3
  //  5  Stretching         23juin 09:00
  //  6  Boxe débutant      23juin 14:00   (complet, max 3)
  //  7  Yoga avancé        23juin 18:00
  //  8  Yoga vinyasa       24juin 08:00
  //  9  Circuit training   24juin 17:00   (complet, max 3)
  // 10  Tabata express     25juin 12:00   chevauche 11
  // 11  Renfo dos          25juin 12:00   chevauche 10
  // 12  Pilates inter      26juin 10:00
  // 13  Cardio kick        26juin 18:00
  // 14  Yoga restauratif   29juin 08:00
  // 15  HIIT & core        29juin 12:00
  // 16  Pilates avancé     29juin 18:00
  // 17  Yoga flow          30juin 08:00
  // 18  Full body HIIT     30juin 12:00
  // 19  Boxe confirmé      30juin 18:00
  // 20  Stretching profond  1juil 08:00   chevauche 21
  // 21  Renfo haut corps    1juil 08:00   chevauche 20
  // 22  Pilates & ballon    1juil 14:00
  // 23  Shadow boxing       1juil 18:00
  // 24  Yoga yin            2juil 08:00
  // 25  Abdos express       2juil 12:00
  const reservations: { clientIdx: number; sessionIdx: number; status?: string }[] = [
    // Sophie (0) — conflits visibles sur : 1, 4, 11, 21
    { clientIdx: 0, sessionIdx: 0 },
    { clientIdx: 0, sessionIdx: 2 },
    { clientIdx: 0, sessionIdx: 3 },
    { clientIdx: 0, sessionIdx: 5 },
    { clientIdx: 0, sessionIdx: 7 },
    { clientIdx: 0, sessionIdx: 10 },
    { clientIdx: 0, sessionIdx: 12 },
    { clientIdx: 0, sessionIdx: 14 },
    { clientIdx: 0, sessionIdx: 16 },
    { clientIdx: 0, sessionIdx: 17 },
    { clientIdx: 0, sessionIdx: 20 },
    { clientIdx: 0, sessionIdx: 24 },

    // Lucas (1)
    { clientIdx: 1, sessionIdx: 1 },
    { clientIdx: 1, sessionIdx: 2 },
    { clientIdx: 1, sessionIdx: 4 },
    { clientIdx: 1, sessionIdx: 6 },
    { clientIdx: 1, sessionIdx: 11 },
    { clientIdx: 1, sessionIdx: 15 },
    { clientIdx: 1, sessionIdx: 18 },
    { clientIdx: 1, sessionIdx: 21 },
    { clientIdx: 1, sessionIdx: 25 },

    // Camille (2)
    { clientIdx: 2, sessionIdx: 0 },
    { clientIdx: 2, sessionIdx: 3 },
    { clientIdx: 2, sessionIdx: 6 },
    { clientIdx: 2, sessionIdx: 7 },
    { clientIdx: 2, sessionIdx: 8 },
    { clientIdx: 2, sessionIdx: 12 },
    { clientIdx: 2, sessionIdx: 15 },
    { clientIdx: 2, sessionIdx: 19 },
    { clientIdx: 2, sessionIdx: 22 },

    // Hugo (3)
    { clientIdx: 3, sessionIdx: 1 },
    { clientIdx: 3, sessionIdx: 2 },
    { clientIdx: 3, sessionIdx: 4 },
    { clientIdx: 3, sessionIdx: 5 },
    { clientIdx: 3, sessionIdx: 9 },
    { clientIdx: 3, sessionIdx: 14 },
    { clientIdx: 3, sessionIdx: 17 },
    { clientIdx: 3, sessionIdx: 23 },
    { clientIdx: 3, sessionIdx: 25 },

    // Emma (4)
    { clientIdx: 4, sessionIdx: 0 },
    { clientIdx: 4, sessionIdx: 4 },
    { clientIdx: 4, sessionIdx: 6 },
    { clientIdx: 4, sessionIdx: 8 },
    { clientIdx: 4, sessionIdx: 9 },
    { clientIdx: 4, sessionIdx: 10 },
    { clientIdx: 4, sessionIdx: 13 },
    { clientIdx: 4, sessionIdx: 16 },
    { clientIdx: 4, sessionIdx: 19 },
    { clientIdx: 4, sessionIdx: 22 },
    { clientIdx: 4, sessionIdx: 24 },

    // Léa (5)
    { clientIdx: 5, sessionIdx: 1 },
    { clientIdx: 5, sessionIdx: 2 },
    { clientIdx: 5, sessionIdx: 7 },
    { clientIdx: 5, sessionIdx: 9 },
    { clientIdx: 5, sessionIdx: 11 },
    { clientIdx: 5, sessionIdx: 13 },
    { clientIdx: 5, sessionIdx: 16 },
    { clientIdx: 5, sessionIdx: 18 },
    { clientIdx: 5, sessionIdx: 20 },
    { clientIdx: 5, sessionIdx: 24 },

    // Noah (6)
    { clientIdx: 6, sessionIdx: 2 },
    { clientIdx: 6, sessionIdx: 3 },
    { clientIdx: 6, sessionIdx: 5 },
    { clientIdx: 6, sessionIdx: 8 },
    { clientIdx: 6, sessionIdx: 10 },
    { clientIdx: 6, sessionIdx: 12 },
    { clientIdx: 6, sessionIdx: 15 },
    { clientIdx: 6, sessionIdx: 19 },
    { clientIdx: 6, sessionIdx: 21 },
    { clientIdx: 6, sessionIdx: 23 },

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
