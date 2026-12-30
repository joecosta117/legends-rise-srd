import { and, asc, desc, eq, inArray, sql } from "drizzle-orm"
import { db } from "./db.js"
import { sheetGrants, sheetInvites, sheetPermissions, user } from "./schema.js"

export type SheetRow = typeof sheetPermissions.$inferSelect

export type OwnSheet = {
  id: string
  title: string
  updatedAt: string
  public: boolean
  shareId: string
}

export type SharedSheet = {
  shareId: string
  title: string
  updatedAt: string
}

export type GrantView = {
  userId: string
  email: string
}

const SHARE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

export function newShareId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  let out = ""
  for (const byte of bytes) out += SHARE_ALPHABET[byte & 63]
  return out
}

export async function listOwn(ownerId: string): Promise<OwnSheet[]> {
  return db
    .select({
      id: sheetPermissions.sheetId,
      title: sheetPermissions.title,
      updatedAt: sheetPermissions.updatedAt,
      public: sheetPermissions.public,
      shareId: sheetPermissions.shareId,
    })
    .from(sheetPermissions)
    .where(eq(sheetPermissions.ownerId, ownerId))
    .orderBy(desc(sheetPermissions.updatedAt))
}

export async function getRow(sheetId: string): Promise<SheetRow | null> {
  const rows = await db
    .select()
    .from(sheetPermissions)
    .where(eq(sheetPermissions.sheetId, sheetId))
    .limit(1)
  return rows[0] ?? null
}

export async function getOwnRow(ownerId: string, sheetId: string): Promise<SheetRow | null> {
  const rows = await db
    .select()
    .from(sheetPermissions)
    .where(and(eq(sheetPermissions.sheetId, sheetId), eq(sheetPermissions.ownerId, ownerId)))
    .limit(1)
  return rows[0] ?? null
}

export async function getRowByShareId(shareId: string): Promise<SheetRow | null> {
  const rows = await db
    .select()
    .from(sheetPermissions)
    .where(eq(sheetPermissions.shareId, shareId))
    .limit(1)
  return rows[0] ?? null
}

export async function insertRow(input: {
  sheetId: string
  ownerId: string
  shareId: string
  title: string
  updatedAt: string
}): Promise<SheetRow | null> {
  const rows = await db
    .insert(sheetPermissions)
    .values({ ...input, public: false })
    .onConflictDoNothing()
    .returning()
  return rows[0] ?? null
}

export async function updateRowMeta(
  ownerId: string,
  sheetId: string,
  title: string,
  updatedAt: string,
): Promise<void> {
  await db
    .update(sheetPermissions)
    .set({ title, updatedAt })
    .where(and(eq(sheetPermissions.sheetId, sheetId), eq(sheetPermissions.ownerId, ownerId)))
}

export async function setPublic(sheetId: string, isPublic: boolean): Promise<void> {
  await db
    .update(sheetPermissions)
    .set({ public: isPublic })
    .where(eq(sheetPermissions.sheetId, sheetId))
}

export async function setShareId(sheetId: string, shareId: string): Promise<void> {
  await db.update(sheetPermissions).set({ shareId }).where(eq(sheetPermissions.sheetId, sheetId))
}

export async function listInvites(sheetId: string): Promise<string[]> {
  const rows = await db
    .select({ email: sheetInvites.email })
    .from(sheetInvites)
    .where(eq(sheetInvites.sheetId, sheetId))
    .orderBy(asc(sheetInvites.email))
  return rows.map((row) => row.email)
}

export async function listGrants(sheetId: string): Promise<GrantView[]> {
  return db
    .select({ userId: sheetGrants.userId, email: user.email })
    .from(sheetGrants)
    .innerJoin(user, eq(sheetGrants.userId, user.id))
    .where(eq(sheetGrants.sheetId, sheetId))
    .orderBy(asc(sheetGrants.userId))
}

export async function replaceInvites(sheetId: string, emails: string[]): Promise<void> {
  await db.delete(sheetInvites).where(eq(sheetInvites.sheetId, sheetId))
  if (emails.length > 0) {
    await db
      .insert(sheetInvites)
      .values(emails.map((email) => ({ sheetId, email })))
      .onConflictDoNothing()
  }
}

export async function revokeGrants(sheetId: string, userIds: string[]): Promise<void> {
  if (userIds.length === 0) return
  await db
    .delete(sheetGrants)
    .where(and(eq(sheetGrants.sheetId, sheetId), inArray(sheetGrants.userId, userIds)))
}

export async function claimInvites(userId: string, email: string): Promise<void> {
  await db.run(
    sql`INSERT OR IGNORE INTO sheet_grants (sheet_id, user_id) SELECT sheet_id, ${userId} FROM sheet_invites WHERE email = ${email}`,
  )
  await db.delete(sheetInvites).where(eq(sheetInvites.email, email))
}

export async function listShared(userId: string): Promise<SharedSheet[]> {
  return db
    .select({
      shareId: sheetPermissions.shareId,
      title: sheetPermissions.title,
      updatedAt: sheetPermissions.updatedAt,
    })
    .from(sheetPermissions)
    .innerJoin(sheetGrants, eq(sheetPermissions.sheetId, sheetGrants.sheetId))
    .where(eq(sheetGrants.userId, userId))
    .orderBy(desc(sheetPermissions.updatedAt))
}

export async function grantExists(sheetId: string, userId: string): Promise<boolean> {
  const rows = await db
    .select({ sheetId: sheetGrants.sheetId })
    .from(sheetGrants)
    .where(and(eq(sheetGrants.sheetId, sheetId), eq(sheetGrants.userId, userId)))
    .limit(1)
  return rows.length > 0
}

export async function deleteSheetRows(sheetId: string): Promise<void> {
  await db.delete(sheetGrants).where(eq(sheetGrants.sheetId, sheetId))
  await db.delete(sheetInvites).where(eq(sheetInvites.sheetId, sheetId))
  await db.delete(sheetPermissions).where(eq(sheetPermissions.sheetId, sheetId))
}
