import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import type { Role } from "./constants";

export type Session = {
  userId: string;
  tenantId: string | null;
  role: Role;
  name: string;
  email: string;
  branchId: string | null;
  agentId: string | null;
  avatar: string | null;
};

const COOKIE = "umrahman_session";

function secret() {
  return new TextEncoder().encode(process.env.SESSION_SECRET ?? "dev-secret-umrahman-32chars!!");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(session: Session) {
  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret());
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user || user.status !== "active") return { error: "Email atau password salah." };
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return { error: "Email atau password salah." };
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await createSession({
    userId: user.id,
    tenantId: user.tenantId,
    role: user.role as Role,
    name: user.name,
    email: user.email,
    branchId: user.branchId,
    agentId: user.agentId,
    avatar: user.avatar,
  });
  await prisma.auditLog.create({
    data: {
      id: `al_${Date.now().toString(36)}`,
      tenantId: user.tenantId,
      userId: user.id,
      action: "login",
      entity: "user",
      entityId: user.id,
      detail: `${user.name} login`,
    },
  });
  return { ok: true, role: user.role };
}
