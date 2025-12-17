using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VarlikYonetim.API.Models;

public class Transaction
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(50)]
    public string TransactionNumber { get; set; } = string.Empty;

    [Required]
    public TransactionType TransactionType { get; set; }

    [Required]
    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }

    [StringLength(500)]
    public string? Description { get; set; }

    [Required]
    public TransactionStatus Status { get; set; } = TransactionStatus.Completed;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [Required]
    public int SourceAccountId { get; set; }

    public int? TargetAccountId { get; set; }

    // Navigation properties
    [ForeignKey("SourceAccountId")]
    public virtual Account SourceAccount { get; set; } = null!;

    [ForeignKey("TargetAccountId")]
    public virtual Account? TargetAccount { get; set; }
}

public enum TransactionType
{
    Deposit = 0,      // Para Yatırma
    Withdrawal = 1,   // Para Çekme
    Transfer = 2,     // Havale/Transfer
    Payment = 3       // Ödeme
}

public enum TransactionStatus
{
    Pending = 0,      // Beklemede
    Completed = 1,    // Tamamlandı
    Failed = 2,       // Başarısız
    Cancelled = 3     // İptal Edildi
}

