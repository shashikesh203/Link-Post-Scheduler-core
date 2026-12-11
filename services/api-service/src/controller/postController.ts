import { Request, Response } from "express";
import sql from "../config/db";

import {
  POST_STATUS_VALUES,
  PostStatusEnum,
} from "../utils/enum/postStatusEnum";
import { schedulePostMessage } from "../utils/helper/postProducer";

export const createPost = async (req: Request, res: Response) => {
  try {
    const { content, status, scheduledAt } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Post content is required",
      });
    }

    const postStatus = status ?? PostStatusEnum.SCHEDULED;

    if (!POST_STATUS_VALUES.includes(postStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post status",
        allowedStatuses: POST_STATUS_VALUES,
      });
    }

    // 3. Validate scheduledAt
    if (postStatus === PostStatusEnum.SCHEDULED) {
      if (!scheduledAt || isNaN(Date.parse(scheduledAt))) {
        return res.status(400).json({
          success: false,
          message: "Valid scheduledAt is required",
        });
      }

      if (new Date(scheduledAt).getTime() <= Date.now()) {
        return res.status(400).json({
          success: false,
          message: "Scheduled time must be in the future",
        });
      }
    }

    // 4. Save post in PostgreSQL
    const [post] = await sql`
      INSERT INTO posts (
        content,
        status,
        scheduled_at
      )
      VALUES (
        ${content.trim()},
        ${postStatus},
        ${postStatus === PostStatusEnum.SCHEDULED ? scheduledAt : null}
      )
      RETURNING *
    `;

      const rabbitResult = await schedulePostMessage({
      postId: post.id,
      scheduledAt: post.scheduled_at,
    });

    console.log(`Post ${post.id} saved in PostgreSQL`);

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });

  } catch (error) {
    console.error("Create Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create post",
    });
  }

};

export const getAllPosts = async (req: Request, res: Response) => {
  try {
    const posts = await sql`
      SELECT *
      FROM posts
      ORDER BY created_at DESC
    `;  
    return res.status(200).json({
      success: true,
      message: "Posts retrieved successfully",
      data: posts,
    });
  } catch (error) {
    console.error("Get All Posts Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve posts",
    });
  }
};

