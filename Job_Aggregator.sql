/* ===============================================================
 * ===============================================================
 *                       DATABASE JobAggregator
 * ===============================================================
 * =============================================================== */




CREATE DATABASE IF NOT EXISTS JobAggregator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE JobAggregator;

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;
SET character_set_connection = utf8mb4;


/* ===============================================================
 *                       TABLE OF USER
 * =============================================================== */



CREATE TABLE IF NOT EXISTS user (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    real_name VARCHAR(255) NOT NULL,
    usage_name VARCHAR(255),
    password VARCHAR(60) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    birthdate DATE,
    email_verified BOOLEAN DEFAULT false,
    email_verify_token VARCHAR(255),
    email_verify_expires DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO user (name, real_name, usage_name, password, email, birthdate) VALUES
('Lucas', 'Martin', '', 'Lucas@123', 'lucas.martin@example.com', '1998-04-12'),
('Emma', 'Dubois', '', 'EmmaSecure1', 'emma.dubois@example.com', '2000-09-25'),
('Nathan', 'Lefevre', '', 'NathanPwd99', 'nathan.lefevre@example.com', '1995-01-30'),
('Chloe', 'Moreau', '', 'ChloePass!', 'chloe.moreau@example.com', '1999-07-18'),
('Hugo', 'Garcia', '', 'HugoTest2024', 'hugo.garcia@example.com', '1997-11-03');



/* ===============================================================
 *                  TABLE OF ROLE OF ACCOUNT
 * =============================================================== */


CREATE TABLE IF NOT EXISTS role (
    user_id INT NOT NULL,
    role ENUM('admin', 'user', 'entreprise') DEFAULT 'user',
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO role (role, user_id) 
VALUES ('admin', '1'),
('user', '2'),
('admin', '3'),
('user', '4');


/* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */










/* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */







 /* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */









/* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */









/* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */












 /* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */














 /* ===============================================================
 *                  TABLE OF ...
 * =============================================================== */