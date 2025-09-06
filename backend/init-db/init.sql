CREATE DATABASE IF NOT EXISTS quma_db;
USE quma_db;

CREATE TABLE sessions (
session_id varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
expires int UNSIGNED NOT NULL,
data mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

CREATE TABLE users (
user_id varchar(100) NOT NULL,
full_name varchar(255) NOT NULL,
email varchar(100) NOT NULL,
password varchar(255) NOT NULL,
role enum('user','admin') NOT NULL DEFAULT 'user',
created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

ALTER TABLE sessions
ADD PRIMARY KEY (session_id);

ALTER TABLE users
ADD PRIMARY KEY (user_id),
ADD UNIQUE KEY email (email);

COMMIT;