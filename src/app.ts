import express from "express";
import { doorRoutes } from "./routes/doorRoutes";
import { meRoutes } from "./routes/meRoutes";
import { userRoutes } from "./routes/userRoutes";

export const app = express();

app.use(express.json());

app.get("/health", (_request, response) => {
  return response.json({ ok: true });
});

app.use(userRoutes);
app.use(meRoutes);
app.use(doorRoutes);
