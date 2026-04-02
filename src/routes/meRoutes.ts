import { Router, Request, Response } from "express";
import { authenticateFirebase } from "../middlewares/authenticateFirebase";
import { loadUserAccess } from "../middlewares/loadUserAccess";
import { getGroupRoles } from "../services/keycloakService";

export const meRoutes = Router();

meRoutes.get(
  "/me",
  authenticateFirebase,
  loadUserAccess,
  async (request: Request, response: Response) => {
    if (!request.authUser || !request.userAccess) {
      return response.status(401).json({ message: "Usuário não autenticado." });
    }

    try {
      const roles = await getGroupRoles(request.userAccess.group);

      return response.json({
        authUser: request.authUser,
        userAccess: request.userAccess,
        roles,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Falha ao consultar roles no Keycloak.";

      return response.status(500).json({ message });
    }
  },
);
