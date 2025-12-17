using System.ComponentModel.DataAnnotations;
using VarlikYonetim.API.Models;

namespace VarlikYonetim.API.DTOs;

// Account DTO
public class AccountDto
{
    public int Id { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public string AccountType { get; set; } = string.Empty;
    public decimal Balance { get; set; }
    public string Currency { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public int UserId { get; set; }
    public string? OwnerName { get; set; }
}

// Create Account Request
public class CreateAccountRequest
{
    [Required(ErrorMessage = "Hesap adı zorunludur")]
    [StringLength(50, ErrorMessage = "Hesap adı en fazla 50 karakter olabilir")]
    public string AccountName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Hesap türü zorunludur")]
    public AccountType AccountType { get; set; }

    [StringLength(3)]
    public string Currency { get; set; } = "TRY";
}

// Account with Transactions DTO
public class AccountDetailDto
{
    public int Id { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public string AccountType { get; set; } = string.Empty;
    public decimal Balance { get; set; }
    public string Currency { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<TransactionDto> RecentTransactions { get; set; } = new();
}

