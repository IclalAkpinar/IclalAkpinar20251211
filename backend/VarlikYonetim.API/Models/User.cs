using System.ComponentModel.DataAnnotations;

namespace VarlikYonetim.API.Models;

public class User
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(11, MinimumLength = 11)]
    public string TCKN { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(255)]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string LastName { get; set; } = string.Empty;

    [StringLength(15)]
    public string? PhoneNumber { get; set; }

    [Required]
    public UserRole Role { get; set; } = UserRole.User;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    // Navigation property
    public virtual ICollection<Account> Accounts { get; set; } = new List<Account>();

    // Computed property
    public string FullName => $"{FirstName} {LastName}";
}

public enum UserRole
{
    User = 0,
    Admin = 1
}

