using VarlikYonetim.API.Models;

namespace VarlikYonetim.API.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // Check if data already exists
        if (context.Users.Any())
        {
            return;
        }

        // Create users
        var adminUser = new User
        {
            TCKN = "11111111111",
            Email = "admin@varlikyonetim.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            FirstName = "Admin",
            LastName = "User",
            PhoneNumber = "5551234567",
            Role = UserRole.Admin,
            IsActive = true,
            CreatedAt = DateTime.UtcNow.AddMonths(-6)
        };

        var testUser1 = new User
        {
            TCKN = "22222222222",
            Email = "ahmet.yilmaz@email.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("User123!"),
            FirstName = "Ahmet",
            LastName = "Yılmaz",
            PhoneNumber = "5559876543",
            Role = UserRole.User,
            IsActive = true,
            CreatedAt = DateTime.UtcNow.AddMonths(-5)
        };

        var testUser2 = new User
        {
            TCKN = "33333333333",
            Email = "ayse.demir@email.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("User123!"),
            FirstName = "Ayşe",
            LastName = "Demir",
            PhoneNumber = "5554567890",
            Role = UserRole.User,
            IsActive = true,
            CreatedAt = DateTime.UtcNow.AddMonths(-4)
        };

        context.Users.AddRange(adminUser, testUser1, testUser2);
        await context.SaveChangesAsync();

        // Create accounts
        var adminAccount = new Account
        {
            AccountNumber = "TR001000000001",
            AccountName = "Admin Ana Hesap",
            AccountType = AccountType.Vadesiz,
            Balance = 100000.00m,
            Currency = "TRY",
            IsActive = true,
            UserId = adminUser.Id,
            CreatedAt = DateTime.UtcNow.AddMonths(-6)
        };

        var ahmetVadesiz = new Account
        {
            AccountNumber = "TR002000000001",
            AccountName = "Vadesiz Hesap",
            AccountType = AccountType.Vadesiz,
            Balance = 15000.00m,
            Currency = "TRY",
            IsActive = true,
            UserId = testUser1.Id,
            CreatedAt = DateTime.UtcNow.AddMonths(-5)
        };

        var ahmetBirikim = new Account
        {
            AccountNumber = "TR002000000002",
            AccountName = "Birikim Hesabı",
            AccountType = AccountType.Birikim,
            Balance = 50000.00m,
            Currency = "TRY",
            IsActive = true,
            UserId = testUser1.Id,
            CreatedAt = DateTime.UtcNow.AddMonths(-4)
        };

        var ayseVadesiz = new Account
        {
            AccountNumber = "TR003000000001",
            AccountName = "Ana Hesap",
            AccountType = AccountType.Vadesiz,
            Balance = 25000.00m,
            Currency = "TRY",
            IsActive = true,
            UserId = testUser2.Id,
            CreatedAt = DateTime.UtcNow.AddMonths(-4)
        };

        var ayseYatirim = new Account
        {
            AccountNumber = "TR003000000002",
            AccountName = "Yatırım Hesabı",
            AccountType = AccountType.Yatirim,
            Balance = 75000.00m,
            Currency = "TRY",
            IsActive = true,
            UserId = testUser2.Id,
            CreatedAt = DateTime.UtcNow.AddMonths(-3)
        };

        context.Accounts.AddRange(adminAccount, ahmetVadesiz, ahmetBirikim, ayseVadesiz, ayseYatirim);
        await context.SaveChangesAsync();

        // Create sample transactions
        var transactions = new[]
        {
            new Transaction
            {
                TransactionNumber = "TXN20240301001",
                TransactionType = TransactionType.Transfer,
                Amount = 1000.00m,
                Description = "Ahmet'ten Ayşe'ye transfer",
                Status = TransactionStatus.Completed,
                SourceAccountId = ahmetVadesiz.Id,
                TargetAccountId = ayseVadesiz.Id,
                CreatedAt = DateTime.UtcNow.AddMonths(-2)
            },
            new Transaction
            {
                TransactionNumber = "TXN20240315001",
                TransactionType = TransactionType.Deposit,
                Amount = 5000.00m,
                Description = "Maaş yatırma",
                Status = TransactionStatus.Completed,
                SourceAccountId = ahmetVadesiz.Id,
                TargetAccountId = null,
                CreatedAt = DateTime.UtcNow.AddMonths(-1)
            },
            new Transaction
            {
                TransactionNumber = "TXN20240320001",
                TransactionType = TransactionType.Transfer,
                Amount = 2500.00m,
                Description = "Ayşe'den Ahmet'e ödeme",
                Status = TransactionStatus.Completed,
                SourceAccountId = ayseVadesiz.Id,
                TargetAccountId = ahmetVadesiz.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-15)
            },
            new Transaction
            {
                TransactionNumber = "TXN20240401001",
                TransactionType = TransactionType.Withdrawal,
                Amount = 500.00m,
                Description = "ATM çekimi",
                Status = TransactionStatus.Completed,
                SourceAccountId = ayseVadesiz.Id,
                TargetAccountId = null,
                CreatedAt = DateTime.UtcNow.AddDays(-7)
            }
        };

        context.Transactions.AddRange(transactions);
        await context.SaveChangesAsync();
    }
}

