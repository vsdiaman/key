import { NextFunction, Request, Response } from "express";
import { canGroupPerformAction } from "../services/permissionService";

export function requirePermission(action: string) {
  return async (request: Request, response: Response, next: NextFunction) => {
    if (!request.userAccess) {
      return response.status(401).json({ message: "Acesso do usuário não carregado." });
    }

    try {
      const hasPermission = await canGroupPerformAction(
        request.userAccess.group,
        action,
      );

      if (!hasPermission) {
        return response.status(403).json({
          message: `Grupo '${request.userAccess.group}' não possui permissão para ${action}.`,
        });
      }

      return next();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Falha ao validar permissão no Keycloak.";

      return response.status(500).json({ message });
    }
  };
}
