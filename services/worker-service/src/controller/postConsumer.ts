
import axiosClient from "../config/axiosclient.js";
import sql from "../config/db.js";

import {
    getRabbitChannel,
    READY_QUEUE,
} from "../config/rabbitMQ.js";

interface PostMessage {
    eventId: string;
    event: "POST_SCHEDULED";
    data: {
        postId: number;
        scheduledAt: string;
    };
}

export const startPostConsumer = async () => {
    const channel = getRabbitChannel();

    await channel.consume(
        READY_QUEUE,
        async (msg) => {
            if (!msg) return;

            let postId: number | undefined;

            try {
                // 1. Receive message
                const payload: PostMessage = JSON.parse(
                    msg.content.toString()
                );

                postId = payload.data.postId;

                if (
                    payload.event !== "POST_SCHEDULED" ||
                    !Number.isSafeInteger(postId) ||
                    postId <= 0
                ) {
                    throw new Error("Invalid RabbitMQ message");
                }

                console.log("Received Post ID:", postId);

                // 2. Fetch post
                const [post] = await sql`
                    SELECT *
                    FROM posts
                    WHERE id = ${postId}
                    LIMIT 1
                `;

                if (!post) {
                    console.log("Post not found:", postId);
                    channel.ack(msg);
                    return;
                }

                // 3. Update status to PUBLISHING
                const [claimedPost] = await sql`
                    UPDATE posts
                    SET
                        status = 'PROCESSING',
                        updated_at = NOW()
                    WHERE
                        id = ${postId}
                        AND status = 'SCHEDULED'
                    RETURNING id
                `;

                // Prevent duplicate processing
                if (!claimedPost) {
                    console.log(
                        "Post is not available for publishing:",
                        postId
                    );
                    channel.ack(msg);
                    return;
                }

                // 4. Get LinkedIn user information
                const userInfo = await axiosClient.get(
                    `${process.env.LINKEDIN_BASE_URL}/userinfo`,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}`,
                        },
                    }
                );

                const authorUrn =
                    `urn:li:person:${userInfo.data.sub}`;

                // 5. Prepare LinkedIn payload
                const postPayload = {
                    author: authorUrn,
                    lifecycleState: "PUBLISHED",
                    specificContent: {
                        "com.linkedin.ugc.ShareContent": {
                            shareCommentary: {
                                text: post.content,
                            },
                            shareMediaCategory: "NONE",
                        },
                    },
                    visibility: {
                        "com.linkedin.ugc.MemberNetworkVisibility":
                            "PUBLIC",
                    },
                };

                // 6. Publish on LinkedIn
                const response = await axiosClient.post(
                    "/ugcPosts",
                    postPayload
                );

                console.log("LinkedIn published:", response.data);

                // 7. Update status to PUBLISHED
                await sql`
                    UPDATE posts
                    SET
                        status = 'PUBLISHED',
                        updated_at = NOW()
                    WHERE id = ${postId}
                `;

                // 8. Acknowledge message
                channel.ack(msg);

            } catch (error: any) {
                console.error("Consumer error:", error);

                // 9. Update status to FAILED
                if (postId) {
                    try {
                        await sql`
                            UPDATE posts
                            SET
                                status = 'FAILED',
                                updated_at = NOW()
                            WHERE id = ${postId}
                        `;
                    } catch (dbError) {
                        console.error(
                            "Failed to update post status:",
                            dbError
                        );
                    }
                }

                // 10. Reject message
                channel.nack(msg, false, false);
            }
        },
        {
            noAck: false,
        }
    );

    console.log(`Listening for messages on ${READY_QUEUE}`);
};
