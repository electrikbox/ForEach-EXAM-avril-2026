-- ============================================
-- Sportify Pro — Script de création de la BDD
-- PostgreSQL 16+
-- ============================================

-- Création de la base de données
CREATE DATABASE sportify;
\c sportify

-- Nettoyage (ordre inverse des dépendances)
DROP TABLE IF EXISTS reservation CASCADE;
DROP TABLE IF EXISTS session CASCADE;
DROP TABLE IF EXISTS coach CASCADE;
DROP TABLE IF EXISTS app_user CASCADE;
DROP TABLE IF EXISTS role CASCADE;

-- ============================================
-- TABLE : role
-- ============================================
CREATE TABLE role (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- ============================================
-- TABLE : app_user
-- ============================================
CREATE TABLE app_user (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,          -- hashé bcrypt
    last_name VARCHAR(100) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    role_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_user_role
        FOREIGN KEY (role_id) REFERENCES role(id)
        ON DELETE RESTRICT
);

-- ============================================
-- TABLE : coach
-- Relation 1,1 — 0,1 avec app_user
-- ============================================
CREATE TABLE coach (
    id SERIAL PRIMARY KEY,
    app_user_id INT UNIQUE NOT NULL,
    specialty VARCHAR(100) NOT NULL,

    CONSTRAINT fk_coach_user
        FOREIGN KEY (app_user_id) REFERENCES app_user(id)
        ON DELETE CASCADE
);

-- ============================================
-- TABLE : session
-- Relation 1,N avec coach
-- ============================================
CREATE TABLE session (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    date_time TIMESTAMP NOT NULL,
    duration INT NOT NULL CHECK (duration > 0),               -- en minutes
    max_participants INT NOT NULL CHECK (max_participants > 0),
    coach_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_session_coach
        FOREIGN KEY (coach_id) REFERENCES coach(id)
        ON DELETE CASCADE
);

-- ============================================
-- TABLE : reservation
-- Relations 1,N avec app_user et session
-- Contrainte : un client ne peut réserver qu'une fois la même séance
-- ============================================
CREATE TABLE reservation (
    id SERIAL PRIMARY KEY,
    app_user_id INT NOT NULL,
    session_id INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED'
        CHECK (status IN ('CONFIRMED', 'CANCELLED')),
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_reservation_user
        FOREIGN KEY (app_user_id) REFERENCES app_user(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_reservation_session
        FOREIGN KEY (session_id) REFERENCES session(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_reservation_user_session
        UNIQUE (app_user_id, session_id)
);

-- ============================================
-- INDEX pour les requêtes fréquentes
-- ============================================
CREATE INDEX idx_user_email ON app_user(email);
CREATE INDEX idx_session_date ON session(date_time);
CREATE INDEX idx_session_coach ON session(coach_id);
CREATE INDEX idx_reservation_user ON reservation(app_user_id);
CREATE INDEX idx_reservation_session ON reservation(session_id);
