export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
};

export type AuthSession = { user: SessionUser } | null;

function readSessionUser(body: unknown): SessionUser | null {
  if (typeof body !== "object" || body === null) return null;
  const user = (body as { user?: unknown }).user;
  if (typeof user !== "object" || user === null) return null;
  const { id, name, email, image } = user as Record<string, unknown>;
  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    typeof email !== "string"
  )
    return null;
  return {
    id,
    name,
    email,
    ...(typeof image === "string" || image === null ? { image } : {}),
  };
}

export async function fetchSession(): Promise<AuthSession> {
  try {
    const response = await fetch("/api/auth/get-session", {
      credentials: "same-origin",
    });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    const user = readSessionUser(body);
    return user ? { user } : null;
  } catch {
    return null;
  }
}

export async function signInWithGoogle(returnTo?: string): Promise<void> {
  const callbackURL =
    returnTo ?? window.location.pathname + window.location.search;
  let response: Response;
  try {
    response = await fetch("/api/auth/sign-in/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ provider: "google", callbackURL }),
    });
  } catch {
    throw new Error("Couldn’t reach sign-in. Check your connection and try again.");
  }
  if (!response.ok) throw new Error("Couldn’t start sign-in. Try again.");
  let url: unknown;
  try {
    url = ((await response.json()) as { url?: unknown }).url;
  } catch {
    throw new Error("Couldn’t start sign-in. Try again.");
  }
  if (typeof url !== "string" || !url)
    throw new Error("Couldn’t start sign-in. Try again.");
  window.location.assign(url);
}

export async function signOut(): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/auth/sign-out", {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {
    throw new Error("Couldn’t sign out. Check your connection and try again.");
  }
  if (!response.ok) throw new Error("Couldn’t sign out. Try again.");
}
