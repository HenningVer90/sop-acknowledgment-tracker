import { eq, and, desc, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, departments, sops, acknowledgments, notifications, userDepartments } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Department queries
export async function getDepartments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(departments);
}

export async function getDepartmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(departments).where(eq(departments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createDepartment(name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(departments).values({ name, description });
  return result;
}

// SOP queries
export async function getSOPsByDepartment(departmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sops)
    .where(and(eq(sops.departmentId, departmentId), eq(sops.isActive, true)))
    .orderBy(desc(sops.createdAt));
}

export async function getSOPById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(sops).where(eq(sops.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSOP(data: {
  title: string;
  description?: string;
  content: string;
  departmentId: number;
  uploadedBy: number;
  fileUrl?: string;
  fileKey?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sops).values(data);
  return result;
}

export async function updateSOP(id: number, data: Partial<typeof sops.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(sops).set(data).where(eq(sops.id, id));
}

export async function deactivateSOP(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(sops).set({ isActive: false }).where(eq(sops.id, id));
}

// User-Department queries
export async function getUserDepartments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const userDepts = await db.select().from(userDepartments).where(eq(userDepartments.userId, userId));
  const deptIds = userDepts.map(ud => ud.departmentId);
  if (deptIds.length === 0) return [];
  return db.select().from(departments).where(inArray(departments.id, deptIds));
}

export async function assignUserToDepartment(userId: number, departmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(userDepartments).values({ userId, departmentId });
}

export async function removeUserFromDepartment(userId: number, departmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(userDepartments).where(
    and(eq(userDepartments.userId, userId), eq(userDepartments.departmentId, departmentId))
  );
}

// Acknowledgment queries
export async function createAcknowledgment(data: typeof acknowledgments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(acknowledgments).values(data);
}

export async function getAcknowledgmentsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(acknowledgments)
    .where(eq(acknowledgments.userId, userId))
    .orderBy(desc(acknowledgments.acknowledgedAt));
}

export async function getAcknowledgmentsBySOPId(sopId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(acknowledgments)
    .where(eq(acknowledgments.sopId, sopId))
    .orderBy(desc(acknowledgments.acknowledgedAt));
}

export async function getUserAcknowledgmentForSOP(userId: number, sopId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(acknowledgments)
    .where(and(eq(acknowledgments.userId, userId), eq(acknowledgments.sopId, sopId)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Notification queries
export async function createNotification(data: typeof notifications.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values(data);
}

export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.sentAt));
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(notifications).set({ readAt: new Date() }).where(eq(notifications.id, notificationId));
}

export async function getUnacknowledgedSOPsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get user's departments
  const userDepts = await getUserDepartments(userId);
  if (userDepts.length === 0) return [];

  const deptIds = userDepts.map(d => d.id);

  // Get all active SOPs in user's departments
  const allSOPs = await db.select().from(sops)
    .where(and(inArray(sops.departmentId, deptIds), eq(sops.isActive, true)));

  // Filter out SOPs that have been acknowledged
  const unacknowledged = [];
  for (const sop of allSOPs) {
    const ack = await getUserAcknowledgmentForSOP(userId, sop.id);
    if (!ack) {
      unacknowledged.push(sop);
    }
  }

  return unacknowledged;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users);
}

export async function updateUserDepartment(userId: number, departmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(users).set({ departmentId }).where(eq(users.id, userId));
}
