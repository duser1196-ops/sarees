import jwt from "jsonwebtoken";

const JWT_SECRET  = () => {
  const s = process.env["JWT_SECRET"];
  if (!s) throw new Error("JWT_SECRET environment variable is required.");
  return s;
};
const JWT_EXPIRES = process.env["JWT_EXPIRES_IN"] ?? "7d";

export type TokenRole = "admin" | "customer";

export interface TokenPayload {
  id:    string;
  email: string;
  role:  TokenRole;
  iat?:  number;
  exp?:  number;
}

export function signToken(payload: { id: string; email: string; role: TokenRole }): string {
  return jwt.sign(payload, JWT_SECRET(), { expiresIn: JWT_EXPIRES } as jwt.SignOptions);
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET()) as TokenPayload;
}
