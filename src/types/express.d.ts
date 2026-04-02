import { UserAccess } from "../data/usersAccess";

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        uid: string;
        email?: string;
      };
      userAccess?: UserAccess;
    }
  }
}

export {};
