-- =============================================================================
-- Migration: add RefreshTokens table for Shopii-owned session refresh.
--
-- Stores ONLY a hash of the refresh token (never plaintext). The token itself is
-- issued to the client as an HttpOnly cookie. Rotation/reuse detection use
-- FamilyId and ReplacedByTokenId/RevokedAt.
-- =============================================================================

CREATE TABLE IF NOT EXISTS "RefreshTokens" (
    "RefreshTokenId"    TEXT    NOT NULL CONSTRAINT "PK_RefreshTokens" PRIMARY KEY,
    "UserId"            TEXT    NOT NULL,
    "TokenHash"         TEXT    NOT NULL,
    "FamilyId"          TEXT    NOT NULL,
    "ExpiresAt"         TEXT    NOT NULL,
    "CreatedAt"         TEXT    NOT NULL,
    "RevokedAt"         TEXT    NULL,
    "ReplacedByTokenId" TEXT    NULL,
    "Reason"            TEXT    NULL,
    CONSTRAINT "FK_RefreshTokens_Users_UserId"
        FOREIGN KEY ("UserId") REFERENCES "Users" ("UserId") ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "IX_RefreshTokens_TokenHash"
    ON "RefreshTokens" ("TokenHash");

CREATE INDEX IF NOT EXISTS "IX_RefreshTokens_UserId"
    ON "RefreshTokens" ("UserId");

CREATE INDEX IF NOT EXISTS "IX_RefreshTokens_FamilyId"
    ON "RefreshTokens" ("FamilyId");
