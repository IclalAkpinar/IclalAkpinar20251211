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
public class TransactionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TransactionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/transactions - Get user's transactions
    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<TransactionDto>>> GetMyTransactions([FromQuery] TransactionFilterDto filter)
    {
        var userId = GetCurrentUserId();

        // Get user's account IDs
        var userAccountIds = await _context.Accounts
            .Where(a => a.UserId == userId)
            .Select(a => a.Id)
            .ToListAsync();

        var query = _context.Transactions
            .Include(t => t.SourceAccount)
            .Include(t => t.TargetAccount)
            .Where(t => userAccountIds.Contains(t.SourceAccountId) || 
                       (t.TargetAccountId.HasValue && userAccountIds.Contains(t.TargetAccountId.Value)))
            .AsQueryable();

        // Apply filters
        if (filter.AccountId.HasValue)
        {
            query = query.Where(t => t.SourceAccountId == filter.AccountId || t.TargetAccountId == filter.AccountId);
        }

        if (filter.StartDate.HasValue)
        {
            query = query.Where(t => t.CreatedAt >= filter.StartDate.Value);
        }

        if (filter.EndDate.HasValue)
        {
            query = query.Where(t => t.CreatedAt <= filter.EndDate.Value);
        }

        if (!string.IsNullOrEmpty(filter.TransactionType) && Enum.TryParse<TransactionType>(filter.TransactionType, out var transType))
        {
            query = query.Where(t => t.TransactionType == transType);
        }

        var totalCount = await query.CountAsync();

        var transactions = await query
            .OrderByDescending(t => t.CreatedAt)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(t => MapToTransactionDto(t))
            .ToListAsync();

        return Ok(new PaginatedResponse<TransactionDto>
        {
            Items = transactions,
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        });
    }

    // POST: api/transactions/transfer - Make a transfer
    [HttpPost("transfer")]
    public async Task<ActionResult<TransactionDto>> Transfer([FromBody] TransferRequest request)
    {
        var userId = GetCurrentUserId();

        // Validate source account
        var sourceAccount = await _context.Accounts
            .FirstOrDefaultAsync(a => a.Id == request.SourceAccountId && a.UserId == userId && a.IsActive);

        if (sourceAccount == null)
        {
            return BadRequest(new { message = "Kaynak hesap bulunamadı veya aktif değil" });
        }

        // Validate target account
        var targetAccount = await _context.Accounts
            .FirstOrDefaultAsync(a => a.AccountNumber == request.TargetAccountNumber && a.IsActive);

        if (targetAccount == null)
        {
            return BadRequest(new { message = "Hedef hesap bulunamadı veya aktif değil" });
        }

        // Check if same account
        if (sourceAccount.Id == targetAccount.Id)
        {
            return BadRequest(new { message = "Kaynak ve hedef hesap aynı olamaz" });
        }

        // Check balance
        if (sourceAccount.Balance < request.Amount)
        {
            return BadRequest(new { message = "Yetersiz bakiye" });
        }

        // Create transaction
        using var dbTransaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // Update balances
            sourceAccount.Balance -= request.Amount;
            sourceAccount.UpdatedAt = DateTime.UtcNow;

            targetAccount.Balance += request.Amount;
            targetAccount.UpdatedAt = DateTime.UtcNow;

            // Create transaction record
            var transaction = new Transaction
            {
                TransactionNumber = GenerateTransactionNumber(),
                TransactionType = TransactionType.Transfer,
                Amount = request.Amount,
                Description = request.Description ?? $"Transfer: {sourceAccount.AccountNumber} -> {targetAccount.AccountNumber}",
                Status = TransactionStatus.Completed,
                SourceAccountId = sourceAccount.Id,
                TargetAccountId = targetAccount.Id,
                CreatedAt = DateTime.UtcNow
            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();
            await dbTransaction.CommitAsync();

            // Reload with navigation properties
            await _context.Entry(transaction).Reference(t => t.SourceAccount).LoadAsync();
            await _context.Entry(transaction).Reference(t => t.TargetAccount).LoadAsync();

            return Ok(MapToTransactionDto(transaction));
        }
        catch
        {
            await dbTransaction.RollbackAsync();
            return StatusCode(500, new { message = "Transfer işlemi başarısız oldu" });
        }
    }

    // POST: api/transactions/deposit - Deposit money
    [HttpPost("deposit")]
    public async Task<ActionResult<TransactionDto>> Deposit([FromBody] DepositWithdrawRequest request)
    {
        var userId = GetCurrentUserId();

        var account = await _context.Accounts
            .FirstOrDefaultAsync(a => a.Id == request.AccountId && a.UserId == userId && a.IsActive);

        if (account == null)
        {
            return BadRequest(new { message = "Hesap bulunamadı veya aktif değil" });
        }

        account.Balance += request.Amount;
        account.UpdatedAt = DateTime.UtcNow;

        var transaction = new Transaction
        {
            TransactionNumber = GenerateTransactionNumber(),
            TransactionType = TransactionType.Deposit,
            Amount = request.Amount,
            Description = request.Description ?? "Para Yatırma",
            Status = TransactionStatus.Completed,
            SourceAccountId = account.Id,
            TargetAccountId = null,
            CreatedAt = DateTime.UtcNow
        };

        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync();

        await _context.Entry(transaction).Reference(t => t.SourceAccount).LoadAsync();

        return Ok(MapToTransactionDto(transaction));
    }

    // POST: api/transactions/withdraw - Withdraw money
    [HttpPost("withdraw")]
    public async Task<ActionResult<TransactionDto>> Withdraw([FromBody] DepositWithdrawRequest request)
    {
        var userId = GetCurrentUserId();

        var account = await _context.Accounts
            .FirstOrDefaultAsync(a => a.Id == request.AccountId && a.UserId == userId && a.IsActive);

        if (account == null)
        {
            return BadRequest(new { message = "Hesap bulunamadı veya aktif değil" });
        }

        if (account.Balance < request.Amount)
        {
            return BadRequest(new { message = "Yetersiz bakiye" });
        }

        account.Balance -= request.Amount;
        account.UpdatedAt = DateTime.UtcNow;

        var transaction = new Transaction
        {
            TransactionNumber = GenerateTransactionNumber(),
            TransactionType = TransactionType.Withdrawal,
            Amount = request.Amount,
            Description = request.Description ?? "Para Çekme",
            Status = TransactionStatus.Completed,
            SourceAccountId = account.Id,
            TargetAccountId = null,
            CreatedAt = DateTime.UtcNow
        };

        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync();

        await _context.Entry(transaction).Reference(t => t.SourceAccount).LoadAsync();

        return Ok(MapToTransactionDto(transaction));
    }

    // GET: api/transactions/all - All transactions (Admin only)
    [HttpGet("all")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PaginatedResponse<TransactionDto>>> GetAllTransactions([FromQuery] TransactionFilterDto filter)
    {
        var query = _context.Transactions
            .Include(t => t.SourceAccount)
            .Include(t => t.TargetAccount)
            .AsQueryable();

        if (filter.StartDate.HasValue)
        {
            query = query.Where(t => t.CreatedAt >= filter.StartDate.Value);
        }

        if (filter.EndDate.HasValue)
        {
            query = query.Where(t => t.CreatedAt <= filter.EndDate.Value);
        }

        var totalCount = await query.CountAsync();

        var transactions = await query
            .OrderByDescending(t => t.CreatedAt)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(t => MapToTransactionDto(t))
            .ToListAsync();

        return Ok(new PaginatedResponse<TransactionDto>
        {
            Items = transactions,
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        });
    }

    // PUT: api/transactions/{id}/cancel - Cancel transaction (Admin only)
    [HttpPut("{id}/cancel")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<TransactionDto>> CancelTransaction(int id)
    {
        var transaction = await _context.Transactions
            .Include(t => t.SourceAccount)
            .Include(t => t.TargetAccount)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (transaction == null)
        {
            return NotFound(new { message = "İşlem bulunamadı" });
        }

        if (transaction.Status != TransactionStatus.Completed)
        {
            return BadRequest(new { message = "Sadece tamamlanmış işlemler iptal edilebilir" });
        }

        using var dbTransaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // Reverse the transaction
            if (transaction.TransactionType == TransactionType.Transfer && transaction.TargetAccount != null)
            {
                transaction.SourceAccount.Balance += transaction.Amount;
                transaction.TargetAccount.Balance -= transaction.Amount;
            }
            else if (transaction.TransactionType == TransactionType.Deposit)
            {
                transaction.SourceAccount.Balance -= transaction.Amount;
            }
            else if (transaction.TransactionType == TransactionType.Withdrawal)
            {
                transaction.SourceAccount.Balance += transaction.Amount;
            }

            transaction.Status = TransactionStatus.Cancelled;

            await _context.SaveChangesAsync();
            await dbTransaction.CommitAsync();

            return Ok(MapToTransactionDto(transaction));
        }
        catch
        {
            await dbTransaction.RollbackAsync();
            return StatusCode(500, new { message = "İşlem iptali başarısız oldu" });
        }
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(userIdClaim?.Value ?? "0");
    }

    private static string GenerateTransactionNumber()
    {
        return $"TXN{DateTime.UtcNow:yyyyMMddHHmmss}{Random.Shared.Next(1000, 9999)}";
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

