import dotenv from "dotenv";

dotenv.config();

const required = ["COGNODB_URI", "COGNODB_USERNAME", "COGNODB_PASSWORD"];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const config = {
  uri: process.env.COGNODB_URI,
  username: process.env.COGNODB_USERNAME,
  password: process.env.COGNODB_PASSWORD,
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173"
};
