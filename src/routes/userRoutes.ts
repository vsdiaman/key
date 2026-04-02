import { Router, Request, Response } from "express";
import {
  createUser,
  getAllUsersAccess,
  getUserAccessByUid,
} from "../services/userService";

type UserParams = {
  uid: string;
};

export const userRoutes = Router();

const validGroups = new Set([
  "workspace_admin",
  "workspace_partial",
  "workspace_reader",
]);

userRoutes.post("/users", async (request: Request, response: Response) => {
  try {
    const { name, email, password, workspaceId, group } = request.body;

    if (!name || !email || !password || !workspaceId || !group) {
      return response.status(400).json({
        message: "name, email, password, workspaceId e group são obrigatórios.",
      });
    }

    if (!validGroups.has(String(group))) {
      return response.status(400).json({
        message: "group inválido.",
      });
    }

    const user = await createUser({
      name: String(name),
      email: String(email),
      password: String(password),
      workspaceId: String(workspaceId),
      group: group as
        | "workspace_admin"
        | "workspace_partial"
        | "workspace_reader",
    });

    return response.status(201).json(user);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao criar usuário.";

    return response.status(500).json({ message });
  }
});

userRoutes.get("/users", async (_request: Request, response: Response) => {
  try {
    const users = await getAllUsersAccess();
    return response.json(users);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao listar usuários.";

    return response.status(500).json({ message });
  }
});

userRoutes.get(
  "/users/:uid",
  async (request: Request<UserParams>, response: Response) => {
    try {
      const user = await getUserAccessByUid(request.params.uid);

      if (!user) {
        return response
          .status(404)
          .json({ message: "Usuário não encontrado." });
      }

      return response.json(user);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao buscar usuário.";

      return response.status(500).json({ message });
    }
  },
);
