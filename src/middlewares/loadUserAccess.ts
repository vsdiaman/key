import { NextFunction, Request, Response } from "express";
import { getUserAccessByUid } from "../services/userService";

export async function loadUserAccess(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (!request.authUser) {
    return response.status(401).json({ message: "Usuário não autenticado." });
  }

  const workspaceIdHeader = request.header("x-workspace-id");

  if (!workspaceIdHeader) {
    return response
      .status(400)
      .json({ message: "Header x-workspace-id é obrigatório." });
  }

  const userAccess = await getUserAccessByUid(request.authUser.uid);

  if (!userAccess || userAccess.workspaceId !== workspaceIdHeader) {
    return response.status(403).json({
      message: "Usuário não tem acesso ao workspace informado.",
    });
  }

  request.userAccess = userAccess;

  return next();
}
