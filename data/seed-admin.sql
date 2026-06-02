-- Seed admin user into SQLite staff table
INSERT OR IGNORE INTO staff (id, username, passwordHash, role, email, createdAt)
VALUES (
  'staff_admin',
  'admin',
  '$2a$10$vI8aWBnW3fID.ZQ4/zo1G./kuyV0ejY6fNbuUy1c1tZah3Xzh7j9K',
  'admin',
  'admin@clinic.local',
  datetime('now')
);
