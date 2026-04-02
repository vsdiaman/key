import { getGroupRoles } from "./keycloakService";

const actionToRoleMap: Record<string, string> = {
  "doors:read": "workspace-read",
  "doors:update": "workspace_update",
  "doors:delete": "workspace_delete",
  "doors:open": "workspace_update",
  "doors:close": "workspace_update",
};

export async function canGroupPerformAction(group: string, action: string) {
  const requiredRole = actionToRoleMap[action];

  if (!requiredRole) {
    throw new Error(`Ação '${action}' não mapeada para role.`);
  }

  const roles = await getGroupRoles(group);

  return roles.includes(requiredRole);
}
