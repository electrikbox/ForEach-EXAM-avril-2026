# Sportify Pro

Application web de gestion de séances de coaching sportif.

3 rôles :
- **Client** : consulter et réserver des séances, annuler et re-réserver
- **Coach** : créer des séances, gérer son planning, voir les participants
- **Administrateur** : piloter les utilisateurs, superviser les séances, changer les rôles

## Choix techniques

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| Backend | Node.js + Express (TypeScript) | Léger, standard industrie, structuration manuelle des couches |
| ORM | Prisma | Schéma déclaratif, migrations automatiques, type-safety |
| BDD | PostgreSQL | Relationnelle, robuste, intégrité référentielle native |
| Frontend | React + Vite (TypeScript) | Écosystème mature, bootstrapping rapide |
| State management | Zustand | Store léger, pas de boilerplate |
| Data fetching | TanStack Query | Cache, invalidation, pagination intégrée |
| Auth | JWT (httpOnly cookie + bcrypt) | Stateless, sécurisé contre XSS |
| Doc API | Swagger (swagger-ui-express) | Documentation interactive auto-générée |
| Tests backend | Jest + Supertest | Tests unitaires et d'intégration API |
| Tests frontend | Vitest + Testing Library | Tests composants React |
| Conteneurisation | Docker + docker-compose | 3 services : postgres, api, frontend (nginx) |
| CI/CD | GitHub Actions | Tests + typecheck automatiques sur push/PR |

## Architecture

Architecture 3 tiers — voir le [schéma détaillé](CONCEPTION.md#schéma-darchitecture-3-tiers).

## Sécurité

- JWT stocké en cookie **httpOnly** (immunisé contre XSS)
- Support Bearer token pour accès programmatique
- Mots de passe hashés avec **bcrypt** (10 rounds)
- Middleware Role-Based Access Control : `requireRole("ADMIN")`, `requireRole("CLIENT")`, etc.
- Validation des entrées dans les controllers
- CORS configuré avec origin spécifique

## Installation

### Prérequis

- Node.js >= 20
- PostgreSQL >= 16

### Backend

```bash
cd backend
npm install
cp .env.example .env   # Adapter si nécessaire
npx prisma db push
npx prisma db seed
```

### Frontend

```bash
cd frontend
npm install
```

## Exécution

### Développement

```bash
# Backend (port 3000)
cd backend && npm run dev

# Frontend (port 5173)
cd frontend && npm run dev
```

### Docker (production)

```bash
cp .env.docker.example .env.docker   # Adapter si nécessaire
docker compose up --build
```

L'application est accessible sur `http://localhost` (port 80).

## Tests

Les tests d'intégration utilisent une BDD séparée (`sportify_test`) pour ne pas toucher aux données de développement.

```bash
# Créer la BDD de test (une seule fois)
psql -U sportify -h localhost -d postgres -c "CREATE DATABASE sportify_test;"
cd backend
cp .env.test.example .env.test   # Adapter si nécessaire
export $(cat .env.test | xargs) && npx prisma db push

# Tests unitaires backend (32 tests)
cd backend && npm run test:unit

# Tests d'intégration backend (23 tests)
cd backend && npm run test:integration

# Tous les tests backend
cd backend && npm run test:all

# Tests frontend (18 tests)
cd frontend && npm test
```

**73 tests au total** couvrant :
- Services auth, réservation, séance (unitaires avec Prisma mocké)
- Endpoints auth et réservation (intégration avec vraie BDD)
- Composants LoginPage, Navbar, ConfirmDialog (Vitest + Testing Library)

## Documentation API

Swagger UI accessible sur `http://localhost:3000/api-docs` une fois le backend lancé.

## Comptes de test

| Rôle   | Email                    | Mot de passe |
|--------|--------------------------|--------------|
| Admin  | admin@sportify.fr        | password123  |
| Coach  | marie.dupont@sportify.fr | password123  |
| Client | sophie.martin@mail.fr    | password123  |

Créés automatiquement par le seed (`npx prisma db seed`).

## Fonctionnalités bonus

- **Pagination** : séances paginées côté serveur (offset/limit)
- **Recherche** : recherche par titre de séance
- **Filtre par date** : filtrer les séances par jour
- **Gestion avancée des rôles** : promotion/rétrogradation par l'admin
- **CI/CD** : GitHub Actions (tests unitaires, intégration, frontend, typecheck)
- **Responsive** : bottom bar mobile, cartes adaptatives

## Conception

Diagrammes, MCD, user stories et wireframes : [CONCEPTION.md](CONCEPTION.md)
