
import { Router } from "express";

import { createPost, getAllPosts } from "../controller/postController.js";

const router = Router();

router.post("/", createPost);
router.get("/", getAllPosts);

export default router;
