using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VarlikYonetim.API.Models;

public class Account
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(20)]
    public string AccountNumber { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string AccountName { get; set; } = string.Empty;

    [Required]
    public AccountType AccountType { get; set; }

    [Required]
    [Column(TypeName = "decimal(18,2)")]
    public decimal Balance { get; set; } = 0;

    [Required]
    [StringLength(3)]
    public string Currency { get; set; } = "TRY";

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    // Foreign Key
    [Required]
    public int UserId { get; set; }

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual User User { get; set; } = null!;

    public virtual ICollection<Transaction> OutgoingTransactions { get; set; } = new List<Transaction>();
    public virtual ICollection<Transaction> IncomingTransactions { get; set; } = new List<Transaction>();
}

public enum AccountType
{
    Vadesiz = 0,      // Vadesiz Hesap
    Vadeli = 1,       // Vadeli Hesap
    Birikim = 2,      // Birikim Hesabı
    Yatirim = 3       // Yatırım Hesabı
}

