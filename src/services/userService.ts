import { firebaseAuth, firebaseDb } from "../config/firebase";
import { UserAccess, UserGroup } from "../data/usersAccess";

type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  workspaceId: string;
  group: UserGroup;
};

const usersCollection = firebaseDb.collection("users_access");

export async function createUser(input: CreateUserInput) {
  const firebaseUser = await firebaseAuth.createUser({
    displayName: input.name,
    email: input.email,
    password: input.password,
    emailVerified: false,
    disabled: false,
  });

  const now = new Date().toISOString();

  const userAccess: UserAccess = {
    firebaseUid: firebaseUser.uid,
    email: input.email,
    name: input.name,
    workspaceId: input.workspaceId,
    group: input.group,
    createdAt: now,
    updatedAt: now,
  };

  await usersCollection.doc(firebaseUser.uid).set(userAccess);

  return userAccess;
}

export async function getAllUsersAccess() {
  const snapshot = await usersCollection.get();

  return snapshot.docs.map((doc) => doc.data() as UserAccess);
}

export async function getUserAccessByUid(firebaseUid: string) {
  const document = await usersCollection.doc(firebaseUid).get();

  if (!document.exists) {
    return null;
  }

  return document.data() as UserAccess;
}
