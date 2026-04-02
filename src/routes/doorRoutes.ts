import { Request, Response, Router } from "express";
import { doors } from "../data/doors";
import { authenticateFirebase } from "../middlewares/authenticateFirebase";
import { loadUserAccess } from "../middlewares/loadUserAccess";
import { requirePermission } from "../middlewares/requirePermission";

export const doorRoutes = Router();

doorRoutes.get(
  "/doors",
  authenticateFirebase,
  loadUserAccess,
  requirePermission("doors:read"),
  (_request: Request, response: Response) => {
    return response.json(doors);
  },
);

doorRoutes.put(
  "/doors/:id",
  authenticateFirebase,
  loadUserAccess,
  requirePermission("doors:update"),
  (request: Request<{ id: string }>, response: Response) => {
    const door = doors.find((item) => item.id === request.params.id);

    if (!door) {
      return response.status(404).json({ message: "Porta não encontrada." });
    }

    const { name } = request.body;

    if (!name) {
      return response.status(400).json({ message: "name é obrigatório." });
    }

    door.name = String(name);

    return response.json(door);
  },
);

doorRoutes.delete(
  "/doors/:id",
  authenticateFirebase,
  loadUserAccess,
  requirePermission("doors:delete"),
  (request: Request<{ id: string }>, response: Response) => {
    const index = doors.findIndex((item) => item.id === request.params.id);

    if (index === -1) {
      return response.status(404).json({ message: "Porta não encontrada." });
    }

    const [removedDoor] = doors.splice(index, 1);

    return response.json(removedDoor);
  },
);

doorRoutes.post(
  "/doors/:id/open",
  authenticateFirebase,
  loadUserAccess,
  requirePermission("doors:open"),
  (request: Request<{ id: string }>, response: Response) => {
    const door = doors.find((item) => item.id === request.params.id);

    if (!door) {
      return response.status(404).json({ message: "Porta não encontrada." });
    }

    door.isOpen = true;

    return response.json(door);
  },
);

doorRoutes.post(
  "/doors/:id/close",
  authenticateFirebase,
  loadUserAccess,
  requirePermission("doors:close"),
  (request: Request<{ id: string }>, response: Response) => {
    const door = doors.find((item) => item.id === request.params.id);

    if (!door) {
      return response.status(404).json({ message: "Porta não encontrada." });
    }

    door.isOpen = false;

    return response.json(door);
  },
);
