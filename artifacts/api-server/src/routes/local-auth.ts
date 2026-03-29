import bcrypt from "bcryptjs";
import { Router, type IRouter, type Request, type Response } from "express";
import { db, sessionsTable, localCredentialsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createSession, SESSION_COOKIE, SESSION_TTL, type SessionData } from "../lib/auth";

const router: IRouter = Router();
const SALT_ROUNDS = 10;

function setSessionCookie(res: Response, sid: string) {
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

async function seedAdminUser() {
  const [existing] = await db
    .select()
    .from(localCredentialsTable)
    .where(eq(localCredentialsTable.username, "admin"));

  if (!existing) {
    const passwordHash = await bcrypt.hash("123456", SALT_ROUNDS);
    await db.insert(localCredentialsTable).values({
      username: "admin",
      passwordHash,
      displayName: "Admin",
    });
    console.log("[local-auth] Seeded admin user");
  }
}

seedAdminUser().catch(console.error);

router.post("/auth/login", async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required" });
    return;
  }

  const [cred] = await db
    .select()
    .from(localCredentialsTable)
    .where(eq(localCredentialsTable.username, username.trim().toLowerCase()));

  if (!cred) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  const valid = await bcrypt.compare(password, cred.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  const sessionData: SessionData = {
    user: {
      id: `local:${cred.username}`,
      email: null,
      firstName: cred.displayName ?? cred.username,
      lastName: null,
      profileImageUrl: null,
    },
    access_token: "local",
  };

  const sid = await createSession(sessionData);
  setSessionCookie(res, sid);
  res.json({ success: true, user: sessionData.user });
});

router.post("/auth/register", async (req: Request, res: Response) => {
  const { username, password, displayName } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required" });
    return;
  }

  if (password.length < 4) {
    res.status(400).json({ error: "Password must be at least 4 characters" });
    return;
  }

  const [existing] = await db
    .select()
    .from(localCredentialsTable)
    .where(eq(localCredentialsTable.username, username.trim().toLowerCase()));

  if (existing) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const [created] = await db
    .insert(localCredentialsTable)
    .values({
      username: username.trim().toLowerCase(),
      passwordHash,
      displayName: displayName?.trim() || username.trim(),
    })
    .returning();

  const sessionData: SessionData = {
    user: {
      id: `local:${created.username}`,
      email: null,
      firstName: created.displayName ?? created.username,
      lastName: null,
      profileImageUrl: null,
    },
    access_token: "local",
  };

  const sid = await createSession(sessionData);
  setSessionCookie(res, sid);
  res.json({ success: true, user: sessionData.user });
});

export default router;
