1. Clone the repository and install dependencies using `npm install`.
2. Configure your environment variables in `.env` by referring to `.env.example` ,get access token from linkedin developer option configuration.
3. Start the required Docker containers (PostgreSQL, RabbitMQ, Redis) using `docker compose up -d --build` the compose file is given in the root.
4. Verify that all containers are running using `docker compose ps`.
5. Start the API Service in development mode using `npm run dev` (Nodemon will automatically restart the server on file changes).