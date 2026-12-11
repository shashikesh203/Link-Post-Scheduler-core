import "dotenv/config";
import { connectRabbitMQ } from "../worker-service/src/config/rabbitMQ.js";
import { startPostConsumer } from "./src/controller/postConsumer.js";
import sql from "./src/config/db.js";



const startServer = async () => {
    try {

        await connectRabbitMQ();

        await startPostConsumer();

        await sql`SELECT 1`;

        console.log("Worker Service started successfully");
    } catch (error) {
        console.error("Worker Service startup failed:", error);
        process.exit(1);
    }
};

startServer();