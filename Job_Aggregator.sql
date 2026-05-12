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
    reset_token VARCHAR(255),
    reset_expires DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;




/* ===============================================================
 *                  TABLE OF ROLE OF ACCOUNT
 * =============================================================== */


CREATE TABLE IF NOT EXISTS role (
    user_id INT NOT NULL,
    role ENUM('admin', 'user', 'entreprise') DEFAULT 'user',
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



/* ===============================================================
 *                  TABLE OF JOB OFFER
 * =============================================================== */

CREATE TABLE IF NOT EXISTS job_offer (
    id INT AUTO_INCREMENT PRIMARY KEY,
    companyId VARCHAR(255),
    contractTypes ENUM('apprenticeship', 'fixedTerm', 'freelance', 'internship', 'partTime', 'permanent'),
    createdAt BIGINT,
    creatorId VARCHAR(255),
    descriptionPreview TEXT,
    details JSON,
    helmetHandle VARCHAR(255),
    globalId VARCHAR(255),
    lastUpdate BIGINT,
    publishDate BIGINT,
    premium BOOLEAN,
    profession JSON,
    seoAlias VARCHAR(255),
    skillList JSON,
    status VARCHAR(255),
    title VARCHAR(255),
    smallCompany JSON,
    geoloc JSON,
    objectID VARCHAR(255),
    formattedPlaces VARCHAR(255),
    type VARCHAR(255),
    application30Days BOOLEAN,
    reference VARCHAR(255),
    ranking INT,
    analytics JSON
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


/* ===============================================================
 *                  TABLE OF Favorite Job
 * =============================================================== */


CREATE TABLE IF NOT EXISTS fav_job_offer (
    job_offer_id INT NOT NULL,
    USER_ID INT NOT NULL,
    FOREIGN KEY (USER_ID) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (job_offer_id) REFERENCES job_offer(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;





 /* ===============================================================
 *                  TABLE OF Job 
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