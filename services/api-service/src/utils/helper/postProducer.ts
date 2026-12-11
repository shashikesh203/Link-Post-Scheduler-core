import { randomUUID } from "crypto";

import {
  getRabbitChannel,
  POST_DLX,
  READY_ROUTING_KEY,
} from "../../config/rabbitmq";

interface SchedulePostPayload {
  postId: number;
  scheduledAt: string | Date;
}

export const schedulePostMessage = async ({
  postId,
  scheduledAt,
}: SchedulePostPayload) => {
  const channel = getRabbitChannel();

  const scheduledTime = new Date(scheduledAt).getTime();
  const currentTime = Date.now();

  const ttl = scheduledTime - currentTime;

  if (!Number.isFinite(ttl) || ttl <= 0) {
    throw new Error("Scheduled time must be in the future");
  }

  const eventId = randomUUID();

  // Create a separate delay queue for this event.
  const delayQueue = `post.delay.${eventId}`;

  await channel.assertQueue(delayQueue, {
    durable: true,

    arguments: {
      "x-message-ttl": ttl,

      "x-dead-letter-exchange": POST_DLX,

      "x-dead-letter-routing-key": READY_ROUTING_KEY,

      "x-expires": ttl + 86400000,
    },
  });

  const message = {
    eventId,
    event: "POST_SCHEDULED",

    data: {
      postId,
      scheduledAt: new Date(scheduledAt).toISOString(),
    },
  };

  const published = channel.sendToQueue(
    delayQueue,
    Buffer.from(JSON.stringify(message)),
    {
      persistent: true,
      contentType: "application/json",
      messageId: eventId,
      timestamp: Date.now(),
    }
  );

  if (!published) {
    throw new Error("RabbitMQ write buffer is full");
  }

  console.log("Post scheduled in RabbitMQ:", {
    postId,
    eventId,
    ttl,
  });

  return {
    eventId,
    delayQueue,
    ttl,
  };
};