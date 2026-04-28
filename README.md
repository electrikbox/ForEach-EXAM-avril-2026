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

## Conception

### MCD (Modèle Conceptuel de Données)

![MCD](images/mcd.png)

### Diagramme de cas d'utilisation

![Cas d'utilisation](images/use-case.png)

### User Stories

#### Client
- **US-1** : En tant que visiteur, je veux créer un compte afin d'accéder aux séances de coaching
- **US-2** : En tant qu'utilisateur, je veux me connecter afin d'accéder à mon espace
- **US-3** : En tant que client, je veux voir la liste des séances disponibles afin de choisir celle qui me convient
- **US-4** : En tant que client, je veux réserver une séance afin de participer à un coaching
- **US-5** : En tant que client, je veux annuler ma réservation afin de libérer ma place

#### Coach
- **US-6** : En tant que coach, je veux créer une séance afin de proposer un créneau à mes clients
- **US-7** : En tant que coach, je veux voir mon planning afin de gérer mon emploi du temps
- **US-8** : En tant que coach, je veux voir les participants d'une séance afin de préparer mon coaching

#### Administrateur
- **US-9** : En tant qu'administrateur, je veux gérer les utilisateurs afin de piloter l'activité
- **US-10** : En tant qu'administrateur, je veux voir toutes les séances afin de superviser l'activité

### Maquettes (wireframes)

#### Pages publiques

| Login | Register |
|-------|----------|
| ![Login](images/wireframes/wireframe-01.png) | ![Register](images/wireframes/wireframe-02.png) |

#### Vue Client

| Liste des séances | Mes réservations |
|-------------------|------------------|
| ![Séances](images/wireframes/wireframe-03.png) | ![Réservations](images/wireframes/wireframe-04.png) |

#### Vue Coach

| Mon planning | Créer une séance | Participants |
|-------------|------------------|--------------|
| ![Planning](images/wireframes/wireframe-05.png) | ![Création](images/wireframes/wireframe-06.png) | ![Participants](images/wireframes/wireframe-07.png) |

#### Vue Admin

| Gestion utilisateurs | Supervision séances |
|---------------------|---------------------|
| ![Users](images/wireframes/wireframe-08.png) | ![Sessions](images/wireframes/wireframe-09.png) |

#### Navbar (variantes par rôle)

![Navbar](images/wireframes/wireframe-10.png)

### Règles de gestion

| # | Règle |
|---|-------|
| RG1 | Une séance a un nombre maximum de participants |
| RG2 | Un client ne peut pas réserver deux séances au même créneau |
| RG3 | Réservation uniquement si des places sont disponibles |
| RG4 | Les utilisateurs doivent être authentifiés |
