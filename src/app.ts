import express from "express";
import { userRoutes } from "./routes/userRoutes";

export const app = express();

app.use(express.json());

app.get("/health", (_request, response) => {
  return response.json({ ok: true });
});

app.use(userRoutes);
