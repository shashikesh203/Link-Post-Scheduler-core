1. Clone the repository and install dependencies using `npm install`.
2. Configure your environment variables in `.env` by referring to `.env.example`.
3. Start the required Docker containers (PostgreSQL, RabbitMQ, Redis) using `docker compose up -d --build`.
4. Verify that all containers are running using `docker compose ps`.
5. Start the API Service in development mode using `npm run dev` (Nodemon will automatically restart the server on file changes).


table schema
-- Create PostgreSQL enum
CREATE TYPE post_status AS ENUM (
    'SCHEDULED',
    'PROCESSING',
    'PUBLISHED',
    'FAILED'
);

-- Create posts table
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    status post_status NOT NULL DEFAULT 'SCHEDULED',
    scheduled_at TIMESTAMPTZ,
    linkedin_post_id VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
