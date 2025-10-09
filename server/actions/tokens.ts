"use server"

import { eq } from "drizzle-orm"
import { db } from ".."
import {
  emailTokens,
  passwordResetTokens,
  twoFactorTokens,
  users,
} from "../schema"
import crypto from "crypto"

const TOKEN_EXPIRY_MS = 3600 * 1000

export const getVerificationTokenByEmail = async (email: string) => {
  try {
    const verificationToken = await db.query.emailTokens.findFirst({
      where: eq(emailTokens.email, email),
    })
    return verificationToken
  } catch (error) {
    console.error("Error fetching verification token by email:", error)
    return null
  }
}

export const generateEmailVerificationToken = async (email: string) => {
  try {
    const token = crypto.randomUUID()
    const expires = new Date(new Date().getTime() + TOKEN_EXPIRY_MS)

    const existingToken = await getVerificationTokenByEmail(email)

    if (existingToken) {
      await db.delete(emailTokens).where(eq(emailTokens.id, existingToken.id))
    }

    const verificationToken = await db
      .insert(emailTokens)
      .values({
        email,
        token,
        expires,
      })
      .returning()
    return verificationToken
  } catch (error) {
    console.error("Error generating email verification token:", error)
    return null
  }
}

export const newVerification = async (token: string) => {
  try {
    const existingToken = await getVerificationTokenByEmail(token)
    if (!existingToken) return { error: "Token not found" }
    
    const hasExpired = new Date(existingToken.expires) < new Date()
    if (hasExpired) return { error: "Token has expired" }

    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, existingToken.email),
    })
    if (!existingUser) return { error: "Email does not exist" }

    await db
      .update(users)
      .set({
        emailVerified: new Date(),
        email: existingToken.email,
      })
      .where(eq(users.id, existingUser.id))

    await db.delete(emailTokens).where(eq(emailTokens.id, existingToken.id))
    return { success: "Email Verified" }
  } catch (error) {
    console.error("Error verifying email:", error)
    return { error: "An error occurred during verification" }
  }
}

export const getPasswordResetTokenByToken = async (token: string) => {
  try {
    const passwordResetToken = await db.query.passwordResetTokens.findFirst({
      where: eq(passwordResetTokens.token, token),
    })
    return passwordResetToken
  } catch (error) {
    console.error("Error fetching password reset token by token:", error)
    return null
  }
}

export const getPasswordResetTokenByEmail = async (email: string) => {
  try {
    const passwordResetToken = await db.query.passwordResetTokens.findFirst({
      where: eq(passwordResetTokens.email, email),
    })
    return passwordResetToken
  } catch (error) {
    console.error("Error fetching password reset token by email:", error)
    return null
  }
}

export const getTwoFactorTokenByEmail = async (email: string) => {
  try {
    const twoFactorToken = await db.query.twoFactorTokens.findFirst({
      where: eq(twoFactorTokens.email, email),
    })
    return twoFactorToken
  } catch (error) {
    console.error("Error fetching two-factor token by email:", error)
    return null
  }
}

export const getTwoFactorTokenByToken = async (token: string) => {
  try {
    const twoFactorToken = await db.query.twoFactorTokens.findFirst({
      where: eq(twoFactorTokens.token, token),
    })
    return twoFactorToken
  } catch (error) {
    console.error("Error fetching two-factor token by token:", error)
    return null
  }
}

export const generatePasswordResetToken = async (email: string) => {
  try {
    const token = crypto.randomUUID()
    const expires = new Date(new Date().getTime() + TOKEN_EXPIRY_MS)

    const existingToken = await getPasswordResetTokenByEmail(email)
    if (existingToken) {
      await db
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.id, existingToken.id))
    }
    const passwordResetToken = await db
      .insert(passwordResetTokens)
      .values({
        email,
        token,
        expires,
      })
      .returning()
    return passwordResetToken
  } catch (error) {
    console.error("Error generating password reset token:", error)
    return null
  }
}

export const generateTwoFactorToken = async (email: string) => {
  try {
    const buffer = crypto.randomBytes(3)
    const token = (buffer.readUIntBE(0, 3) % 900000 + 100000).toString()
    const expires = new Date(new Date().getTime() + TOKEN_EXPIRY_MS)

    const existingToken = await getTwoFactorTokenByEmail(email)
    if (existingToken) {
      await db
        .delete(twoFactorTokens)
        .where(eq(twoFactorTokens.id, existingToken.id))
    }
    const twoFactorToken = await db
      .insert(twoFactorTokens)
      .values({
        email,
        token,
        expires,
      })
      .returning()
    return twoFactorToken
  } catch (error) {
    console.error("Error generating two-factor token:", error)
    return null
  }
}
