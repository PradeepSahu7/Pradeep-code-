import express from "express";
import rateLimiter from "../middleware/rateLImiter.js";
import { getData } from "../contoller/dataController.js";

const router = express.Router();

router.get("/data", rateLimiter, getData);

router.get("/", (req, res) => {
  return res.status(200).json({
    status: "Server is running",
    endpoints: {
      "/": "Server status",
      "/data": "Protected endpoint with rate limiting (requires userid header)",
    },
  });
});

export default router;
