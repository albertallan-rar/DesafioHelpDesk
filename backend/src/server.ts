import "dotenv/config";
import express from "express";
import { routes } from "./routes";

const PORT = Number(process.env.PORT ?? 5789);
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

const app = express();

app.use((request, response, next) => {
  response.header("Access-Control-Allow-Origin", FRONTEND_URL);
  response.header(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization",
  );
  response.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );

  if (request.method === "OPTIONS") {
    return response.sendStatus(204);
  }

  next();
});
app.use(express.json());
app.use(routes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
