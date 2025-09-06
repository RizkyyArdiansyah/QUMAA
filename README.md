📚 QUMAA (Question Maker Application)

Artificial Intelligence-powered Question Maker Application
Funded by Hibah Kemdiktisaintek-DPPM 2025



📌 Overview

QUMAA is an AI-based application designed to assist educators and students in generating academic questions automatically.
The platform is built with a scalable, containerized architecture, separating concerns between frontend, backend (authentication), and database services.

This project is part of the Hibah Kemdiktisaintek-DPPM 2025 grant, developed in collaboration between faculty members and students.




🛠️ Tech Stack

Frontend: Vite
 + React
 + Tailwind CSS

Backend (Auth Service): Express.js

Database: MySQL 8

Containerization & Orchestration: Docker
 + Docker Compose



📂 Project Structure


QUMAA/
│── backend/
│   ├── src/                  # Express.js source code
│   ├── init-db/              # MySQL init scripts
│   ├── .env.example          # Example environment variables for backend
│   ├── Dockerfile.backend    # Dockerfile for backend
│   ├── app.js                # Entry point
│   └── package.json
│
│── frontend/
│   ├── src/                  # React (Vite) source code
│   ├── public/               # Public assets
│   ├── .env.example          # Example environment variables for frontend
│   ├── nginx.conf            # Nginx config for serving frontend + proxy API
│   ├── Dockerfile.frontend   # Dockerfile for frontend
│   └── package.json
│
│── .env.example              # Root env (docker-compose variables)
│── docker-compose.yml        # Multi-service orchestration
│── .dockerignore             # Files ignored by Docker
│── .gitignore                # Files ignored by Git
│── README.md                 # Project documentation


