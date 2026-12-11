import "dotenv/config";
import amqp, {
  type Channel,
  type ChannelModel,
} from "amqplib";

let connection: ChannelModel;
let channel: Channel;

export const POST_DLX = "post.dlx";
export const READY_QUEUE = "post.ready.queue";
export const READY_ROUTING_KEY = "post.ready";

export const connectRabbitMQ = async (): Promise<Channel> => {
    console.log("Connecting to RabbitMQ...",process.env.RABBITMQ_URL);
  connection = await amqp.connect(
    process.env.RABBITMQ_URL!
  );

  channel = await connection.createChannel();

  await channel.assertExchange(POST_DLX, "direct", {
    durable: true,
  });

  await channel.assertQueue(READY_QUEUE, {
    durable: true,
  });

  await channel.bindQueue(
    READY_QUEUE,
    POST_DLX,
    READY_ROUTING_KEY
  );

  await channel.prefetch(1);

  console.log("Scheduler RabbitMQ connected");

  return channel;
};

export const getRabbitChannel = (): Channel => {
  if (!channel) {
    throw new Error("RabbitMQ channel not initialized");
  }

  return channel;
};