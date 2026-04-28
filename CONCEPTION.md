### Schéma d’architecture (3 tiers)

![Architecture](images/architecture.png)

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

| #   | Règle                                                             |
|-----|-------------------------------------------------------------------|
| RG1 | Une séance a un nombre maximum de participants                    |
| RG2 | Un client ne peut pas réserver deux séances au même créneau       |
| RG3 | Réservation uniquement si des places sont disponibles             |
| RG4 | Les utilisateurs doivent être authentifiés                        |
| RG5 | Seul le coach propriétaire peut modifier ou supprimer ses séances |
| RG6 | L'administrateur a accès CRUD sur tous les utilisateurs           |
| RG7 | Un client ne peut réserver qu'une seule fois la même séance       |
| RG8 | Les mots de passe sont hashés (bcrypt), jamais stockés en clair   |
