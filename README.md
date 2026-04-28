# Sportify Pro

Application web de gestion de séances de coaching sportif.

3 rôles :
- **Client** : consulter et réserver des séances
- **Coach** : créer des séances et gérer son planning
- **Administrateur** : piloter les utilisateurs et superviser les séances

## Choix techniques

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| Backend | Node.js + Express (TypeScript) | Léger, standard industrie, structuration manuelle des couches |
| ORM | Prisma | Schéma déclaratif, migrations automatiques, type-safety |
| BDD | PostgreSQL | Relationnelle, robuste, intégrité référentielle native |
| Frontend | React + Vite (TypeScript) | Écosystème mature, bootstrapping rapide |
| Auth | JWT (jsonwebtoken + bcrypt) | Stateless, adapté REST |
| Doc API | Swagger (swagger-ui-express + swagger-jsdoc) | Documentation interactive auto-générée |

## Installation

### Prérequis

- Node.js >= 20
- PostgreSQL >= 16

### Backend

```bash
cd backend
npm install
```

Créer un fichier `.env` dans `backend/` :

```
DATABASE_URL="postgresql://sportify:sportify@localhost:5432/sportify"
JWT_SECRET="votre-secret-jwt"
PORT=3000
```

Appliquer les migrations et le seed :

```bash
npx prisma migrate dev
npx prisma db seed
```

### Frontend

```bash
cd frontend
npm install
```

## Exécution

```bash
# Backend (port 3000)
cd backend
npm run dev

# Frontend (port 5173)
cd frontend
npm run dev
```

## Documentation API

Swagger UI accessible sur `http://localhost:3000/api-docs` une fois le backend lancé.

## Comptes de test

| Rôle   | Email                    | Mot de passe |
|--------|--------------------------|--------------|
| Admin  | admin@sportify.fr        | password123  |
| Coach  | marie.dupont@sportify.fr | password123  |
| Client | sophie.martin@mail.fr    | password123  |

Ces comptes sont créés automatiquement par le seed (`npx prisma db seed`).

## Conception

[Schemas & diagrammes](CONCEPTION.md)