import Cookies from "js-cookie";

const ACCESS_TOKEN_COOKIE = "accessToken";
export const ACCESS_TOKEN_CHANGE_EVENT = "access-token-change";

type JwtPayload = {
  exp?: number;
};

function notifyAccessTokenChange() {
  window.dispatchEvent(new Event(ACCESS_TOKEN_CHANGE_EVENT));
}

export function subscribeToAccessTokenChange(onStoreChange: () => void) {
  window.addEventListener(ACCESS_TOKEN_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener(ACCESS_TOKEN_CHANGE_EVENT, onStoreChange);
  };
}

function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const payload = token.split(".")[1];

    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );

    return JSON.parse(atob(paddedBase64)) as JwtPayload;
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  const payload = decodeJwtPayload(token);

  if (!payload?.exp || payload.exp * 1000 <= Date.now()) {
    throw new Error("O servidor retornou um token inválido ou expirado.");
  }

  Cookies.set(ACCESS_TOKEN_COOKIE, token, {
    expires: new Date(payload.exp * 1000),
    path: "/",
    sameSite: "lax",
    secure: window.location.protocol === "https:",
  });
  notifyAccessTokenChange();
}

export function clearAccessToken(): void {
  Cookies.remove(ACCESS_TOKEN_COOKIE, { path: "/" });
  notifyAccessTokenChange();
}

export function getAccessToken(): string | undefined {
  const token = Cookies.get(ACCESS_TOKEN_COOKIE);

  if (!token) return undefined;

  const payload = decodeJwtPayload(token);

  if (!payload?.exp || payload.exp * 1000 <= Date.now()) {
    clearAccessToken();
    return undefined;
  }

  return token;
}
