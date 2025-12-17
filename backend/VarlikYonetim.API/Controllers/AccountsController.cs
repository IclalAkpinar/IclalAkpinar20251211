using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VarlikYonetim.API.Data;
using VarlikYonetim.API.DTOs;
using VarlikYonetim.API.Models;

namespace VarlikYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AccountsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/accounts - Current user's accounts
    [HttpGet]
    public async Task<ActionResult<List<AccountDto>>> GetMyAccounts()
    {
        var userId = GetCurrentUserId();

        var accounts = await _context.Accounts
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => MapToAccountDto(a))
            .ToListAsync();

        return Ok(accounts);
    }

    // GET: api/accounts/{id} - Get account by ID with transactions
    [HttpGet("{id}")]
    public async Task<ActionResult<AccountDetailDto>> GetAccount(int id)
    {
        var userId = GetCurrentUserId();
        var isAdmin = User.IsInRole("Admin");

        var account = await _context.Accounts
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (account == null)
        {
            return NotFound(new { message = "Hesap bulunamadı" });
        }

        // Check ownership or admin
        if (account.UserId != userId && !isAdmin)
        {
            return Forbid();
        }

        var recentTransactions = await _context.Transactions
            .Where(t => t.SourceAccountId == id || t.TargetAccountId == id)
            .OrderByDescending(t => t.CreatedAt)
            .Take(10)
            .Select(t => MapToTransactionDto(t))
            .ToListAsync();

        return Ok(new AccountDetailDto
        {
            Id = account.Id,
            AccountNumber = account.AccountNumber,
            AccountName = account.AccountName,
            AccountType = account.AccountType.ToString(),
            Balance = account.Balance,
            Currency = account.Currency,
            IsActive = account.IsActive,
            CreatedAt = account.CreatedAt,
            RecentTransactions = recentTransactions
        });
    }

    // POST: api/accounts - Create new account
    [HttpPost]
    public async Task<ActionResult<AccountDto>> CreateAccount([FromBody] CreateAccountRequest request)
    {
        var userId = GetCurrentUserId();

        // Generate unique account number
        var accountNumber = GenerateAccountNumber(userId);

        var account = new Account
        {
            AccountNumber = accountNumber,
            AccountName = request.AccountName,
            AccountType = request.AccountType,
            Balance = 0,
            Currency = request.Currency,
            IsActive = true,
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Accounts.Add(account);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAccount), new { id = account.Id }, MapToAccountDto(account));
    }

    // PUT: api/accounts/{id}/status - Toggle account status
    [HttpPut("{id}/status")]
    public async Task<ActionResult<AccountDto>> ToggleAccountStatus(int id)
    {
        var userId = GetCurrentUserId();
        var isAdmin = User.IsInRole("Admin");

        var account = await _context.Accounts.FindAsync(id);

        if (account == null)
        {
            return NotFound(new { message = "Hesap bulunamadı" });
        }

        if (account.UserId != userId && !isAdmin)
        {
            return Forbid();
        }

        account.IsActive = !account.IsActive;
        account.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(MapToAccountDto(account));
    }

    // GET: api/accounts/all - All accounts (Admin only)
    [HttpGet("all")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<AccountDto>>> GetAllAccounts()
    {
        var accounts = await _context.Accounts
            .Include(a => a.User)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AccountDto
            {
                Id = a.Id,
                AccountNumber = a.AccountNumber,
                AccountName = a.AccountName,
                AccountType = a.AccountType.ToString(),
                Balance = a.Balance,
                Currency = a.Currency,
                IsActive = a.IsActive,
                CreatedAt = a.CreatedAt,
                UserId = a.UserId,
                OwnerName = a.User.FirstName + " " + a.User.LastName
            })
            .ToListAsync();

        return Ok(accounts);
    }

    // GET: api/accounts/search/{accountNumber} - Search account by number
    [HttpGet("search/{accountNumber}")]
    public async Task<ActionResult<AccountDto>> SearchAccount(string accountNumber)
    {
        var account = await _context.Accounts
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.AccountNumber == accountNumber && a.IsActive);

        if (account == null)
        {
            return NotFound(new { message = "Hesap bulunamadı" });
        }

        return Ok(new AccountDto
        {
            Id = account.Id,
            AccountNumber = account.AccountNumber,
            AccountName = account.AccountName,
            AccountType = account.AccountType.ToString(),
            Balance = 0, // Don't expose balance to other users
            Currency = account.Currency,
            IsActive = account.IsActive,
            CreatedAt = account.CreatedAt,
            UserId = account.UserId,
            OwnerName = account.User.FirstName + " " + account.User.LastName
        });
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(userIdClaim?.Value ?? "0");
    }

    private string GenerateAccountNumber(int userId)
    {
        var random = new Random();
        var number = random.Next(100000, 999999);
        return $"TR{userId:D3}{number:D8}";
    }

    private static AccountDto MapToAccountDto(Account account)
    {
        return new AccountDto
        {
            Id = account.Id,
            AccountNumber = account.AccountNumber,
            AccountName = account.AccountName,
            AccountType = account.AccountType.ToString(),
            Balance = account.Balance,
            Currency = account.Currency,
            IsActive = account.IsActive,
            CreatedAt = account.CreatedAt,
            UserId = account.UserId
        };
    }

    private static TransactionDto MapToTransactionDto(Transaction transaction)
    {
        return new TransactionDto
        {
            Id = transaction.Id,
            TransactionNumber = transaction.TransactionNumber,
            TransactionType = transaction.TransactionType.ToString(),
            Amount = transaction.Amount,
            Description = transaction.Description,
            Status = transaction.Status.ToString(),
            CreatedAt = transaction.CreatedAt,
            SourceAccountId = transaction.SourceAccountId,
            SourceAccountNumber = transaction.SourceAccount?.AccountNumber ?? "",
            TargetAccountId = transaction.TargetAccountId,
            TargetAccountNumber = transaction.TargetAccount?.AccountNumber
        };
    }
}

