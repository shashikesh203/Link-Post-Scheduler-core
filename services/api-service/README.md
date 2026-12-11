1. Clone the repository and install dependencies using `npm install`.
2. Configure your environment variables in `.env` by referring to `.env.example`.
3. Start the required Docker containers (PostgreSQL, RabbitMQ, Redis) using `docker compose up -d --build`.
4. Verify that all containers are running using `docker compose ps`.
5. Start the API Service in development mode using `npm run dev` (Nodemon will automatically restart the server on file changes).