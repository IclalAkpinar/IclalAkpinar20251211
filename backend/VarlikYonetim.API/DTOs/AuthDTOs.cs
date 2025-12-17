using System.ComponentModel.DataAnnotations;

namespace VarlikYonetim.API.DTOs;

// Register Request
public class RegisterRequest
{
    [Required(ErrorMessage = "TCKN zorunludur")]
    [StringLength(11, MinimumLength = 11, ErrorMessage = "TCKN 11 karakter olmalıdır")]
    [RegularExpression(@"^\d{11}$", ErrorMessage = "TCKN sadece rakamlardan oluşmalıdır")]
    public string TCKN { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-posta zorunludur")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi giriniz")]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre zorunludur")]
    [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public string Password { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre tekrarı zorunludur")]
    [Compare("Password", ErrorMessage = "Şifreler eşleşmiyor")]
    public string ConfirmPassword { get; set; } = string.Empty;

    [Required(ErrorMessage = "Ad zorunludur")]
    [StringLength(50)]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Soyad zorunludur")]
    [StringLength(50)]
    public string LastName { get; set; } = string.Empty;

    [Phone(ErrorMessage = "Geçerli bir telefon numarası giriniz")]
    [StringLength(15)]
    public string? PhoneNumber { get; set; }
}

// Login Request
public class LoginRequest
{
    [Required(ErrorMessage = "TCKN veya E-posta zorunludur")]
    public string Identifier { get; set; } = string.Empty; // TCKN veya Email

    [Required(ErrorMessage = "Şifre zorunludur")]
    public string Password { get; set; } = string.Empty;
}

// Login Response
public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public UserDto User { get; set; } = null!;
}

// User DTO
public class UserDto
{
    public int Id { get; set; }
    public string TCKN { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string Role { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

// User Profile Update Request
public class UpdateProfileRequest
{
    [StringLength(50)]
    public string? FirstName { get; set; }

    [StringLength(50)]
    public string? LastName { get; set; }

    [Phone]
    [StringLength(15)]
    public string? PhoneNumber { get; set; }
}

