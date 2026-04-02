import { NextFunction, Request, Response } from "express";
import { firebaseAuth } from "../config/firebase";

export async function authenticateFirebase(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const authorizationHeader = request.headers.authorization;

  if (!authorizationHeader) {
    return response.status(401).json({ message: "Token não enviado." });
  }

  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return response.status(401).json({ message: "Formato do token inválido." });
  }

  try {
    const decodedToken = await firebaseAuth.verifyIdToken(token);

    request.authUser = {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };

    return next();
  } catch {
    return response.status(401).json({ message: "Token inválido." });
  }
}
