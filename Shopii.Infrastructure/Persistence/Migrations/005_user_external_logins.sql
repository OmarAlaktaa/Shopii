-- =============================================================================
-- Migration: add UserExternalLogins table for external identity providers.
-- Provider + ProviderUserId (Google `sub`) is the stable identity key.
-- =============================================================================

CREATE TABLE IF NOT EXISTS "UserExternalLogins" (
    "ExternalLoginId" TEXT NOT NULL CONSTRAINT "PK_UserExternalLogins" PRIMARY KEY,
    "UserId"          TEXT NOT NULL,
    "Provider"        TEXT NOT NULL,
    "ProviderUserId"  TEXT NOT NULL,
    "CreatedAt"       TEXT NOT NULL,
    CONSTRAINT "FK_UserExternalLogins_Users_UserId"
        FOREIGN KEY ("UserId") REFERENCES "Users" ("UserId") ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "IX_UserExternalLogins_Provider_ProviderUserId"
    ON "UserExternalLogins" ("Provider", "ProviderUserId");

CREATE INDEX IF NOT EXISTS "IX_UserExternalLogins_UserId"
    ON "UserExternalLogins" ("UserId");
