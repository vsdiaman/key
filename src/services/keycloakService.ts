type KeycloakTokenResponse = {
  access_token: string;
  expires_in: number;
};

type KeycloakGroup = {
  id: string;
  name: string;
};

type KeycloakRole = {
  name: string;
};

let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0;

function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }

  return value;
}

export async function getKeycloakAccessToken() {
  const now = Date.now();

  if (cachedToken && cachedTokenExpiresAt > now) {
    return cachedToken;
  }

  const baseUrl = getRequiredEnv("KEYCLOAK_BASE_URL");
  const realm = getRequiredEnv("KEYCLOAK_REALM");
  const clientId = getRequiredEnv("KEYCLOAK_CLIENT_ID");
  const clientSecret = getRequiredEnv("KEYCLOAK_CLIENT_SECRET");

  const tokenUrl = `${baseUrl}/realms/${realm}/protocol/openid-connect/token`;

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  const tokenResponse = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!tokenResponse.ok) {
    const errorBody = await tokenResponse.text();
    throw new Error(
      `Falha ao autenticar no Keycloak: ${tokenResponse.status} ${errorBody}`,
    );
  }

  const tokenData = (await tokenResponse.json()) as KeycloakTokenResponse;

  cachedToken = tokenData.access_token;
  cachedTokenExpiresAt = now + Math.max(tokenData.expires_in - 30, 1) * 1000;

  return tokenData.access_token;
}

export async function getGroupRoles(groupName: string): Promise<string[]> {
  const baseUrl = getRequiredEnv("KEYCLOAK_BASE_URL");
  const realm = getRequiredEnv("KEYCLOAK_REALM");
  const accessToken = await getKeycloakAccessToken();

  const groupsUrl = `${baseUrl}/admin/realms/${realm}/groups?search=${encodeURIComponent(groupName)}`;

  const groupsResponse = await fetch(groupsUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!groupsResponse.ok) {
    const errorBody = await groupsResponse.text();
    throw new Error(
      `Falha ao consultar grupos no Keycloak: ${groupsResponse.status} ${errorBody}`,
    );
  }

  const groups = (await groupsResponse.json()) as KeycloakGroup[];
  const group = groups.find((item) => item.name === groupName);

  if (!group) {
    throw new Error(`Grupo '${groupName}' não encontrado no Keycloak.`);
  }

  const rolesUrl = `${baseUrl}/admin/realms/${realm}/groups/${group.id}/role-mappings/realm/composite`;

  const rolesResponse = await fetch(rolesUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!rolesResponse.ok) {
    const errorBody = await rolesResponse.text();
    throw new Error(
      `Falha ao consultar roles do grupo no Keycloak: ${rolesResponse.status} ${errorBody}`,
    );
  }

  const roles = (await rolesResponse.json()) as KeycloakRole[];
  return roles.map((role) => role.name);
}
