import "dotenv/config";

import axios from "axios";


const baseURL = process.env.LINKEDIN_BASE_URL;
const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;

if (!baseURL || !accessToken) {
  throw new Error("LinkedIn environment variables are missing");
}

const axiosClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
    "X-Restli-Protocol-Version": "2.0.0",
  },
});

export default axiosClient;
