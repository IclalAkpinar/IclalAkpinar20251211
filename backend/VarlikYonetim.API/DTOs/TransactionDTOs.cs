using System.ComponentModel.DataAnnotations;

namespace VarlikYonetim.API.DTOs;

// Transaction DTO
public class TransactionDto
{
    public int Id { get; set; }
    public string TransactionNumber { get; set; } = string.Empty;
    public string TransactionType { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? Description { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public int SourceAccountId { get; set; }
    public string SourceAccountNumber { get; set; } = string.Empty;
    public int? TargetAccountId { get; set; }
    public string? TargetAccountNumber { get; set; }
}

// Transfer Request
public class TransferRequest
{
    [Required(ErrorMessage = "Kaynak hesap zorunludur")]
    public int SourceAccountId { get; set; }

    [Required(ErrorMessage = "Hedef hesap numarası zorunludur")]
    public string TargetAccountNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tutar zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Tutar 0'dan büyük olmalıdır")]
    public decimal Amount { get; set; }

    [StringLength(500)]
    public string? Description { get; set; }
}

// Deposit/Withdrawal Request
public class DepositWithdrawRequest
{
    [Required(ErrorMessage = "Hesap zorunludur")]
    public int AccountId { get; set; }

    [Required(ErrorMessage = "Tutar zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Tutar 0'dan büyük olmalıdır")]
    public decimal Amount { get; set; }

    [StringLength(500)]
    public string? Description { get; set; }
}

// Transaction History Filter
public class TransactionFilterDto
{
    public int? AccountId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? TransactionType { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

// Paginated Response
public class PaginatedResponse<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
}

