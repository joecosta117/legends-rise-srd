import { and, asc, eq, isNull, sql } from "drizzle-orm"
import { db } from "./db.js"
import { sheet, sheetAccess, user } from "./schema.js"

export type SheetRow = typeof sheet.$inferSelect

export type OwnSheetRow = {
  id: string
  public: boolean
  shareId: string
}

export type OwnSheet = OwnSheetRow & {
  title: string
  updatedAt: string
}

export type SharedSheetRow = {
  id: string
  ownerId: string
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

export type AccessRow = {
  email: string
  claimedBy: string | null
}

const SHARE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

export function newShareId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  let out = ""
  for (const byte of bytes) out += SHARE_ALPHABET[byte & 63]
  return out
}

export async function listOwnRows(ownerId: string): Promise<OwnSheetRow[]> {
  return db
    .select({ id: sheet.id, public: sheet.public, shareId: sheet.shareId })
    .from(sheet)
    .where(eq(sheet.ownerId, ownerId))
}

export async function getRow(sheetId: string): Promise<SheetRow | null> {
  const rows = await db.select().from(sheet).where(eq(sheet.id, sheetId)).limit(1)
  return rows[0] ?? null
}

export async function getOwnRow(ownerId: string, sheetId: string): Promise<SheetRow | null> {
  const rows = await db
    .select()
    .from(sheet)
    .where(and(eq(sheet.id, sheetId), eq(sheet.ownerId, ownerId)))
    .limit(1)
  return rows[0] ?? null
}

export async function getRowByShareId(shareId: string): Promise<SheetRow | null> {
  const rows = await db.select().from(sheet).where(eq(sheet.shareId, shareId)).limit(1)
  return rows[0] ?? null
}

export async function insertRow(input: {
  id: string
  ownerId: string
  shareId: string
}): Promise<SheetRow | null> {
  const rows = await db
    .insert(sheet)
    .values({ ...input, public: false })
    .onConflictDoNothing()
    .returning()
  return rows[0] ?? null
}

export async function setPublic(
  ownerId: string,
  sheetId: string,
  isPublic: boolean,
): Promise<void> {
  await db
    .update(sheet)
    .set({ public: isPublic })
    .where(and(eq(sheet.id, sheetId), eq(sheet.ownerId, ownerId)))
}

export async function setShareId(
  ownerId: string,
  sheetId: string,
  shareId: string,
): Promise<void> {
  await db
    .update(sheet)
    .set({ shareId })
    .where(and(eq(sheet.id, sheetId), eq(sheet.ownerId, ownerId)))
}

export async function listAccessForOwner(
  ownerId: string,
  sheetId: string,
): Promise<AccessRow[]> {
  return db
    .select({ email: sheetAccess.email, claimedBy: sheetAccess.claimedBy })
    .from(sheetAccess)
    .innerJoin(sheet, eq(sheetAccess.sheetId, sheet.id))
    .where(and(eq(sheetAccess.sheetId, sheetId), eq(sheet.ownerId, ownerId)))
    .orderBy(asc(sheetAccess.email))
}

export async function addInvite(
  ownerId: string,
  sheetId: string,
  email: string,
): Promise<boolean> {
  const rows = await db.all<{ sheet_id: string }>(sql`
    INSERT INTO sheet_access (sheet_id, email, claimed_by)
    SELECT id, ${email}, NULL
    FROM sheet
    WHERE id = ${sheetId} AND owner_id = ${ownerId}
    ON CONFLICT(sheet_id, email) DO UPDATE SET email = excluded.email
    RETURNING sheet_id
  `)
  return rows.length > 0
}

export async function removeAccess(
  ownerId: string,
  sheetId: string,
  email: string,
): Promise<void> {
  await db.run(sql`
    DELETE FROM sheet_access
    WHERE sheet_id = ${sheetId}
      AND email = ${email}
      AND EXISTS (
        SELECT 1 FROM sheet
        WHERE sheet.id = ${sheetId} AND sheet.owner_id = ${ownerId}
      )
  `)
}

export async function claimInvitesByEmail(email: string, userId: string): Promise<void> {
  await db
    .update(sheetAccess)
    .set({ claimedBy: userId })
    .where(and(eq(sheetAccess.email, email), isNull(sheetAccess.claimedBy)))
}

export async function claimInvitesForUser(userId: string): Promise<void> {
  const rows = await db
    .select({ email: user.email, emailVerified: user.emailVerified })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)
  const found = rows[0]
  if (!found || !found.emailVerified) return
  await claimInvitesByEmail(found.email.trim().toLowerCase(), userId)
}

export async function accessGranted(sheetId: string, userId: string): Promise<boolean> {
  const rows = await db
    .select({ sheetId: sheetAccess.sheetId })
    .from(sheetAccess)
    .innerJoin(user, eq(sheetAccess.claimedBy, user.id))
    .where(
      and(
        eq(sheetAccess.sheetId, sheetId),
        eq(sheetAccess.claimedBy, userId),
        eq(user.emailVerified, true),
      ),
    )
    .limit(1)
  return rows.length > 0
}

export async function listSharedRows(userId: string): Promise<SharedSheetRow[]> {
  return db
    .selectDistinct({
      id: sheet.id,
      ownerId: sheet.ownerId,
      shareId: sheet.shareId,
    })
    .from(sheet)
    .innerJoin(sheetAccess, eq(sheet.id, sheetAccess.sheetId))
    .innerJoin(user, eq(sheetAccess.claimedBy, user.id))
    .where(and(eq(sheetAccess.claimedBy, userId), eq(user.emailVerified, true)))
}

export async function deleteSheetRows(ownerId: string, sheetId: string): Promise<void> {
  await db.batch([
    db.run(sql`
      DELETE FROM sheet_access
      WHERE sheet_id = ${sheetId}
        AND EXISTS (
          SELECT 1 FROM sheet
          WHERE sheet.id = ${sheetId} AND sheet.owner_id = ${ownerId}
        )
    `),
    db.run(sql`
      DELETE FROM sheet
      WHERE id = ${sheetId} AND owner_id = ${ownerId}
    `),
  ])
}
