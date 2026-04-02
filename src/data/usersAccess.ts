export type UserGroup =
  | "workspace_admin"
  | "workspace_partial"
  | "workspace_reader";

export type UserAccess = {
  firebaseUid: string;
  email: string;
  name: string;
  workspaceId: string;
  group: UserGroup;
  createdAt: string;
  updatedAt: string;
};
