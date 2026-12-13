-- Sangrila Nepal Express Pvt. Ltd. — MySQL / MariaDB schema
-- Import this file in cPanel > phpMyAdmin > (select your database) > Import.
-- Works on MySQL 5.7+ and MariaDB 10.3+ (Himalayan Host shared hosting).

SET NAMES utf8mb4;
SET time_zone = '+05:45';

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS shipments (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tracking_number VARCHAR(20)  NOT NULL,
  service_type    ENUM('domestic','international','ecommerce','cargo') NOT NULL DEFAULT 'domestic',
  sender_name     VARCHAR(120) NOT NULL,
  sender_phone    VARCHAR(30)  NOT NULL,
  receiver_name   VARCHAR(120) NOT NULL,
  receiver_phone  VARCHAR(30)  NOT NULL,
  origin          VARCHAR(120) NOT NULL,
  destination     VARCHAR(120) NOT NULL,
  weight_kg       DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  pieces          SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  status          ENUM('booked','picked_up','in_transit','at_hub','out_for_delivery','delivered','on_hold','returned') NOT NULL DEFAULT 'booked',
  expected_delivery DATE NULL,
  created_by      INT UNSIGNED NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_shipments_tracking (tracking_number),
  KEY idx_shipments_status (status),
  CONSTRAINT fk_shipments_admin FOREIGN KEY (created_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS shipment_events (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  shipment_id INT UNSIGNED NOT NULL,
  status      ENUM('booked','picked_up','in_transit','at_hub','out_for_delivery','delivered','on_hold','returned') NOT NULL,
  location    VARCHAR(120) NOT NULL,
  note        VARCHAR(255) NULL,
  created_by  INT UNSIGNED NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_events_shipment (shipment_id, created_at),
  CONSTRAINT fk_events_shipment FOREIGN KEY (shipment_id) REFERENCES shipments (id) ON DELETE CASCADE,
  CONSTRAINT fk_events_admin FOREIGN KEY (created_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quote_requests (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name         VARCHAR(120) NOT NULL,
  phone        VARCHAR(30)  NOT NULL,
  email        VARCHAR(190) NULL,
  service_type ENUM('domestic','international','ecommerce','cargo') NOT NULL,
  origin       VARCHAR(120) NOT NULL,
  destination  VARCHAR(120) NOT NULL,
  weight_kg    DECIMAL(8,2) NOT NULL,
  details      TEXT NULL,
  status       ENUM('new','contacted','closed') NOT NULL DEFAULT 'new',
  ip_hash      CHAR(64) NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_quotes_ip (ip_hash, created_at),
  KEY idx_quotes_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(120) NOT NULL,
  phone      VARCHAR(30)  NULL,
  email      VARCHAR(190) NULL,
  message    TEXT NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  ip_hash    CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_attempts (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_hash    CHAR(64) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_attempts_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
