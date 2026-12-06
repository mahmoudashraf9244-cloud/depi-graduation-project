export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
};
type AuthResponse = { data: { token: string; user: AuthUser } };
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";

async function request(path: string, body: object) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as AuthResponse & {
    message?: string;
  };
  if (!response.ok) throw new Error(payload.message ?? "Authentication failed");
  return payload.data;
}

export const register = (body: {
  name: string;
  email: string;
  password: string;
}) => request("/auth/register", body);
export const login = (body: { email: string; password: string }) =>
  request("/auth/login", body);
