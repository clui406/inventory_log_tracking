-- Run this once if the database was created before the "active" column was added.
-- Adds active INT(1): 1 = display, 0 = hide. Existing rows get active = 1.

ALTER TABLE company ADD COLUMN active INT(1) NOT NULL DEFAULT 1;
ALTER TABLE unit ADD COLUMN active INT(1) NOT NULL DEFAULT 1;
ALTER TABLE category ADD COLUMN active INT(1) NOT NULL DEFAULT 1;
ALTER TABLE product ADD COLUMN active INT(1) NOT NULL DEFAULT 1;
