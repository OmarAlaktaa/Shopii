using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Shopii.Infrastructure.Persistence.Migrations;

/// <summary>
/// Applies the hand-authored SQL migrations that this project keeps next to the EF model. 
/// The database was authored separately from EF, so there is no __EFMigrationsHistory table;
/// each migration is responsible for its own idempotency and the runner detects the 
/// resulting schema before applying it.
/// </summary>
public static class DatabaseMigrationRunner
{
    private const string UsersEmailMigration =
        "Shopii.Infrastructure.Persistence.Migrations.001_users_email_partial_unique.sql";

    private const string AuditLogsMigration =
        "Shopii.Infrastructure.Persistence.Migrations.002_audit_logs.sql";

    private const string CountriesMigration =
        "Shopii.Infrastructure.Persistence.Migrations.003_countries.sql";

    private const string RefreshTokensMigration =
        "Shopii.Infrastructure.Persistence.Migrations.004_refresh_tokens.sql";

    private const string UserExternalLoginsMigration =
        "Shopii.Infrastructure.Persistence.Migrations.005_user_external_logins.sql";

    private const string StorefrontMetadataMigration = "003_storefront_metadata";

    private const string EmailIndexName = "IX_Users_Email_Live";
    private const string DeletedAtIndexName = "IX_Users_DeletedAt";
    private const string AuditLogsTableName = "AuditLogs";
    private const string CountriesTableName = "Countries";
    private const string RefreshTokensTableName = "RefreshTokens";
    private const string UserExternalLoginsTableName = "UserExternalLogins";
    private const string RolesTableName = "User_Roles";
    private const string CustomerRoleTitle = "Customer";

    // The storefront metadata is additive, so each column can be added in
    // place. Keeping the definitions here makes the migration idempotent even
    // when a previous startup was interrupted part-way through.
    private static readonly (string Table, string Column, string Definition)[]
        StorefrontMetadataColumns =
        [
            ("Products", "CompareAtPrice", "REAL"),
            ("Products", "Materials", "TEXT"),
            ("Products", "FeaturedRank", "INTEGER NOT NULL DEFAULT 0"),
            ("Products", "IsNew", "INTEGER NOT NULL DEFAULT 0"),
            ("Product_Categories", "Slug", "TEXT"),
            ("Product_Categories", "Blurb", "TEXT"),
            ("Product_Categories", "PreviewImage", "TEXT"),
            ("Product_Categories", "SortIndex", "INTEGER NOT NULL DEFAULT 0"),
            ("Product_Categories", "ShowInNav", "INTEGER NOT NULL DEFAULT 0"),
            ("Payment_Methods", "Note", "TEXT"),
            ("Payment_Methods", "IsActive", "INTEGER NOT NULL DEFAULT 1"),
            ("Payment_Methods", "SortOrder", "INTEGER NOT NULL DEFAULT 0"),
        ];

    public static async Task ApplyDatabaseMigrationsAsync(
        this IServiceProvider services,
        CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();

        var context = scope.ServiceProvider
            .GetRequiredService<ShopiiDbContext>();

        var logger = scope.ServiceProvider
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(DatabaseMigrationRunner));

        var connectionString = context.Database.GetConnectionString()
            ?? throw new InvalidOperationException(
                "The Shopii database connection string was not configured.");

        var dataSource = new SqliteConnectionStringBuilder(connectionString)
            .DataSource;

        if (string.IsNullOrWhiteSpace(dataSource) ||
            string.Equals(dataSource, ":memory:", StringComparison.Ordinal))
        {
            logger.LogInformation(
                "Skipping SQL migrations for an in-memory SQLite database.");
            return;
        }

        var databasePath = Path.GetFullPath(dataSource);

        if (!File.Exists(databasePath))
        {
            logger.LogWarning(
                "SQLite database '{DatabasePath}' was not found; skipping migrations.",
                databasePath);
            return;
        }

        var connection = (SqliteConnection)context.Database.GetDbConnection();

        await ApplyUsersEmailMigrationAsync(
            context,
            connection,
            databasePath,
            logger,
            cancellationToken);

        await ApplyAuditLogsMigrationAsync(
            context,
            connection,
            logger,
            cancellationToken);

        await ApplyCountriesMigrationAsync(
            context,
            connection,
            logger,
            cancellationToken);

        await ApplyRefreshTokensMigrationAsync(
            context,
            connection,
            logger,
            cancellationToken);

        await ApplyUserExternalLoginsMigrationAsync(
            context,
            connection,
            logger,
            cancellationToken);

        await ApplyStorefrontMetadataMigrationAsync(
            context,
            connection,
            databasePath,
            logger,
            cancellationToken);
    }

    private static async Task ApplyUsersEmailMigrationAsync(
        ShopiiDbContext context,
        SqliteConnection connection,
        string databasePath,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            if (await IndexExistsAsync(
                    connection,
                    EmailIndexName,
                    cancellationToken))
            {
                logger.LogInformation(
                    "Migration '{Migration}' is already applied.",
                    UsersEmailMigration);
                return;
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        // Take a copy before rebuilding the Users table. The API is still
        // starting and is the only writer, so the file is consistent here.
        var backupPath = $"{databasePath}.bak-{DateTime.UtcNow:yyyyMMddHHmmssfff}";
        File.Copy(databasePath, backupPath, overwrite: false);

        logger.LogInformation(
            "Backed up SQLite database to '{BackupPath}'.",
            backupPath);

        var script = ReadMigrationScript(UsersEmailMigration);

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            await ExecuteScriptAsync(connection, script, cancellationToken);

            if (!await IndexExistsAsync(
                    connection,
                    EmailIndexName,
                    cancellationToken)
                || !await IndexExistsAsync(
                    connection,
                    DeletedAtIndexName,
                    cancellationToken))
            {
                throw new InvalidOperationException(
                    "The Users email migration ran but the expected indexes are missing.");
            }

            if (await HasForeignKeyViolationsAsync(
                    connection,
                    cancellationToken))
            {
                throw new InvalidOperationException(
                    "The Users email migration left foreign key violations behind.");
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        logger.LogInformation(
            "Applied migration '{Migration}'.",
            UsersEmailMigration);
    }

    private static async Task ApplyAuditLogsMigrationAsync(
        ShopiiDbContext context,
        SqliteConnection connection,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var alreadyApplied = false;

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            alreadyApplied = await TableExistsAsync(
                connection,
                AuditLogsTableName,
                cancellationToken);

            // Always run the idempotent script so a partially applied
            // migration (for example, a table created but an index missing)
            // is repaired on the next startup.
            var script = ReadMigrationScript(AuditLogsMigration);
            await ExecuteScriptAsync(connection, script, cancellationToken);

            if (!await TableExistsAsync(
                    connection,
                    AuditLogsTableName,
                    cancellationToken))
            {
                throw new InvalidOperationException(
                    "The AuditLogs migration ran but the AuditLogs table is missing.");
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        logger.LogInformation(
            alreadyApplied
                ? "Migration '{Migration}' is already applied."
                : "Applied migration '{Migration}'.",
            AuditLogsMigration);
    }

    private static async Task ApplyCountriesMigrationAsync(
        ShopiiDbContext context,
        SqliteConnection connection,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var alreadyApplied = false;

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            alreadyApplied = await TableExistsAsync(
                connection,
                CountriesTableName,
                cancellationToken);

            // Always run the idempotent script so a partially applied
            // migration or missing seed rows are repaired on the next startup.
            var script = ReadMigrationScript(CountriesMigration);
            await ExecuteScriptAsync(connection, script, cancellationToken);

            if (!await TableExistsAsync(
                    connection,
                    CountriesTableName,
                    cancellationToken))
            {
                throw new InvalidOperationException(
                    "The Countries migration ran but the Countries table is missing.");
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        logger.LogInformation(
            alreadyApplied
                ? "Migration '{Migration}' is already applied."
                : "Applied migration '{Migration}'.",
            CountriesMigration);
    }


    private static async Task ApplyRefreshTokensMigrationAsync(
        ShopiiDbContext context,
        SqliteConnection connection,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var alreadyApplied = false;

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            alreadyApplied = await TableExistsAsync(
                connection,
                RefreshTokensTableName,
                cancellationToken);

            var script = ReadMigrationScript(RefreshTokensMigration);
            await ExecuteScriptAsync(connection, script, cancellationToken);

            if (!await TableExistsAsync(connection, RefreshTokensTableName, cancellationToken))
            {
                throw new InvalidOperationException(
                    "The RefreshTokens migration ran but the RefreshTokens table is missing.");
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        logger.LogInformation(
            alreadyApplied
                ? "Migration '{Migration}' is already applied."
                : "Applied migration '{Migration}'.",
            RefreshTokensMigration);
    }

    private static async Task ApplyUserExternalLoginsMigrationAsync(
        ShopiiDbContext context,
        SqliteConnection connection,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var alreadyApplied = false;

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            alreadyApplied = await TableExistsAsync(
                connection,
                UserExternalLoginsTableName,
                cancellationToken);

            var script = ReadMigrationScript(UserExternalLoginsMigration);
            await ExecuteScriptAsync(connection, script, cancellationToken);

            if (!await TableExistsAsync(connection, UserExternalLoginsTableName, cancellationToken))
            {
                throw new InvalidOperationException(
                    "The UserExternalLogins migration ran but the UserExternalLogins table is missing.");
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        logger.LogInformation(
            alreadyApplied
                ? "Migration '{Migration}' is already applied."
                : "Applied migration '{Migration}'.",
            UserExternalLoginsMigration);
    }
    private static async Task ApplyStorefrontMetadataMigrationAsync(
        ShopiiDbContext context,
        SqliteConnection connection,
        string databasePath,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var missingColumns = new List<(string Table, string Column, string Definition)>();

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            foreach (var column in StorefrontMetadataColumns)
            {
                if (!await ColumnExistsAsync(
                        connection,
                        column.Table,
                        column.Column,
                        cancellationToken))
                {
                    missingColumns.Add(column);
                }
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        if (missingColumns.Count == 0)
        {
            logger.LogInformation(
                "Migration '{Migration}' is already applied.",
                StorefrontMetadataMigration);
            return;
        }

        // Adding columns is cheap, but a backup still protects the catalogue
        // if the process is stopped between two ALTER statements.
        var backupPath = $"{databasePath}.bak-{DateTime.UtcNow:yyyyMMddHHmmssfff}";
        File.Copy(databasePath, backupPath, overwrite: false);

        logger.LogInformation(
            "Backed up SQLite database to '{BackupPath}'.",
            backupPath);

        await context.Database.OpenConnectionAsync(cancellationToken);
        try
        {
            foreach (var column in missingColumns)
            {
                using var command = connection.CreateCommand();
                command.CommandText =
                    $"ALTER TABLE \"{column.Table}\" " +
                    $"ADD COLUMN \"{column.Column}\" {column.Definition};";
                await command.ExecuteNonQueryAsync(cancellationToken);
            }

            foreach (var column in StorefrontMetadataColumns)
            {
                if (!await ColumnExistsAsync(
                        connection,
                        column.Table,
                        column.Column,
                        cancellationToken))
                {
                    throw new InvalidOperationException(
                        "The storefront metadata migration ran but a column is missing: " +
                        $"{column.Table}.{column.Column}.");
                }
            }
        }
        finally
        {
            await context.Database.CloseConnectionAsync();
        }

        logger.LogInformation(
            "Applied migration '{Migration}'.",
            StorefrontMetadataMigration);
    }

    private static async Task ExecuteScriptAsync(
        SqliteConnection connection,
        string script,
        CancellationToken cancellationToken)
    {
        using var command = connection.CreateCommand();
        command.CommandText = script;
        await command.ExecuteNonQueryAsync(cancellationToken);
    }

    private static string ReadMigrationScript(string resourceName)
    {
        var assembly = typeof(DatabaseMigrationRunner).Assembly;

        using var stream = assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException(
                $"Embedded migration '{resourceName}' was not found.");

        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    private static async Task<bool> IndexExistsAsync(
        SqliteConnection connection,
        string indexName,
        CancellationToken cancellationToken)
    {
        using var command = connection.CreateCommand();
        command.CommandText =
            "SELECT 1 FROM sqlite_master " +
            "WHERE type = 'index' AND name = $name LIMIT 1;";
        command.Parameters.AddWithValue("$name", indexName);

        var result = await command.ExecuteScalarAsync(cancellationToken);
        return result is not null;
    }

    private static async Task<bool> TableExistsAsync(
        SqliteConnection connection,
        string tableName,
        CancellationToken cancellationToken)
    {
        using var command = connection.CreateCommand();
        command.CommandText =
            "SELECT 1 FROM sqlite_master " +
            "WHERE type = 'table' AND name = $name LIMIT 1;";
        command.Parameters.AddWithValue("$name", tableName);

        var result = await command.ExecuteScalarAsync(cancellationToken);
        return result is not null;
    }

    private static async Task<bool> RoleExistsAsync(
        SqliteConnection connection,
        string roleTitle,
        CancellationToken cancellationToken)
    {
        using var command = connection.CreateCommand();
        command.CommandText =
            $"SELECT 1 FROM \"{RolesTableName}\" " +
            "WHERE \"Title\" = $title LIMIT 1;";
        command.Parameters.AddWithValue("$title", roleTitle);

        var result = await command.ExecuteScalarAsync(cancellationToken);
        return result is not null;
    }

    private static async Task<bool> ColumnExistsAsync(
        SqliteConnection connection,
        string tableName,
        string columnName,
        CancellationToken cancellationToken)
    {
        using var command = connection.CreateCommand();
        command.CommandText = $"PRAGMA table_info(\"{tableName}\");";

        using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            // cid, name, type, notnull, dflt_value, pk
            var name = reader.GetString(1);
            if (string.Equals(name, columnName, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        return false;
    }

    private static async Task<bool> HasForeignKeyViolationsAsync(
        SqliteConnection connection,
        CancellationToken cancellationToken)
    {
        using var command = connection.CreateCommand();
        command.CommandText = "PRAGMA foreign_key_check;";

        using var reader = await command.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken);
    }
}




