const REMEMBERED_CREDENTIALS_KEY = "meril-dashboard:remembered-login";

export type RememberedLogin = {
  email: string;
  password: string;
};

function canUseStorage() {
  return typeof window !== "undefined";
}

export function getRememberedLogin(): RememberedLogin | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const raw = localStorage.getItem(REMEMBERED_CREDENTIALS_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<RememberedLogin>;
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    const password = typeof parsed.password === "string" ? parsed.password : "";

    if (!email) {
      return null;
    }

    return { email, password };
  } catch {
    return null;
  }
}

export function saveRememberedLogin(credentials: RememberedLogin) {
  if (!canUseStorage()) {
    return;
  }

  localStorage.setItem(
    REMEMBERED_CREDENTIALS_KEY,
    JSON.stringify({
      email: credentials.email.trim(),
      password: credentials.password,
    }),
  );
}

export function clearRememberedLogin() {
  if (!canUseStorage()) {
    return;
  }

  localStorage.removeItem(REMEMBERED_CREDENTIALS_KEY);
}
