-- ============================================
-- Sportify Pro — Données initiales (seed)
-- A exécuter après create_tables.sql
-- ============================================

-- Rôles
INSERT INTO role (name) VALUES
    ('ADMIN'),
    ('COACH'),
    ('CLIENT');

-- Admin par défaut
-- Mot de passe : admin123 (hash bcrypt)
INSERT INTO app_user (email, password, last_name, first_name, role_id)
VALUES (
    'admin@sportify.fr',
    '$2b$10$XQxBGVXEehJDKySMONBCWuVGHPNkNCS4C1QJyRdQxyr1GJn1sqivy',
    'Admin',
    'Sportify',
    (SELECT id FROM role WHERE name = 'ADMIN')
);

-- Coachs de test
INSERT INTO app_user (email, password, last_name, first_name, role_id)
VALUES
    ('coach.marie@sportify.fr', '$2b$10$XQxBGVXEehJDKySMONBCWuVGHPNkNCS4C1QJyRdQxyr1GJn1sqivy', 'Dupont', 'Marie', (SELECT id FROM role WHERE name = 'COACH')),
    ('coach.lucas@sportify.fr', '$2b$10$XQxBGVXEehJDKySMONBCWuVGHPNkNCS4C1QJyRdQxyr1GJn1sqivy', 'Martin', 'Lucas', (SELECT id FROM role WHERE name = 'COACH'));

INSERT INTO coach (app_user_id, specialty)
VALUES
    ((SELECT id FROM app_user WHERE email = 'coach.marie@sportify.fr'), 'Yoga'),
    ((SELECT id FROM app_user WHERE email = 'coach.lucas@sportify.fr'), 'CrossFit');

-- Clients de test
INSERT INTO app_user (email, password, last_name, first_name, role_id)
VALUES
    ('alice@example.com', '$2b$10$XQxBGVXEehJDKySMONBCWuVGHPNkNCS4C1QJyRdQxyr1GJn1sqivy', 'Leclerc', 'Alice', (SELECT id FROM role WHERE name = 'CLIENT')),
    ('bob@example.com', '$2b$10$XQxBGVXEehJDKySMONBCWuVGHPNkNCS4C1QJyRdQxyr1GJn1sqivy', 'Moreau', 'Bob', (SELECT id FROM role WHERE name = 'CLIENT'));

-- Séances de test
INSERT INTO session (title, description, date_time, duration, max_participants, coach_id)
VALUES
    ('Yoga matinal', 'Séance de yoga pour bien commencer la journée', '2026-05-05 08:00:00', 60, 10, (SELECT id FROM coach WHERE specialty = 'Yoga')),
    ('CrossFit intensif', 'Entraînement haute intensité', '2026-05-05 10:00:00', 45, 8, (SELECT id FROM coach WHERE specialty = 'CrossFit')),
    ('Yoga relaxation', 'Séance axée sur la détente et la respiration', '2026-05-06 18:00:00', 90, 15, (SELECT id FROM coach WHERE specialty = 'Yoga'));

-- Réservations de test
INSERT INTO reservation (app_user_id, session_id, status)
VALUES
    ((SELECT id FROM app_user WHERE email = 'alice@example.com'), (SELECT id FROM session WHERE title = 'Yoga matinal'), 'CONFIRMED'),
    ((SELECT id FROM app_user WHERE email = 'bob@example.com'), (SELECT id FROM session WHERE title = 'CrossFit intensif'), 'CONFIRMED'),
    ((SELECT id FROM app_user WHERE email = 'alice@example.com'), (SELECT id FROM session WHERE title = 'CrossFit intensif'), 'CANCELLED');
