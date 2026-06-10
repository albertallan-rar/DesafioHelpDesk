export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const USER_STORAGE_KEY = "helpdesk-user";

export function storeUser(user: AuthenticatedUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function getStoredUser(): AuthenticatedUser | null {
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthenticatedUser;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

export function clearStoredUser(): void {
  localStorage.removeItem(USER_STORAGE_KEY);
}
