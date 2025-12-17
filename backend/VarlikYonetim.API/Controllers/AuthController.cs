using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using VarlikYonetim.API.Data;
using VarlikYonetim.API.DTOs;
using VarlikYonetim.API.Models;

namespace VarlikYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthController(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpPost("register")]
    public async Task<ActionResult<LoginResponse>> Register([FromBody] RegisterRequest request)
    {
        // Check if TCKN already exists
        if (await _context.Users.AnyAsync(u => u.TCKN == request.TCKN))
        {
            return BadRequest(new { message = "Bu TCKN ile kayıtlı bir kullanıcı zaten mevcut" });
        }

        // Check if Email already exists
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
        {
            return BadRequest(new { message = "Bu e-posta adresi ile kayıtlı bir kullanıcı zaten mevcut" });
        }

        // Create new user
        var user = new User
        {
            TCKN = request.TCKN,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            FirstName = request.FirstName,
            LastName = request.LastName,
            PhoneNumber = request.PhoneNumber,
            Role = UserRole.User,  // Yeni kullanıcılar her zaman "User" rolünde
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Otomatik olarak bir vadesiz hesap oluştur
        var account = new Account
        {
            AccountNumber = GenerateAccountNumber(user.Id),
            AccountName = "Ana Hesap",
            AccountType = AccountType.Vadesiz,
            Balance = 0,
            Currency = "TRY",
            IsActive = true,
            UserId = user.Id,
            CreatedAt = DateTime.UtcNow
        };

        _context.Accounts.Add(account);
        await _context.SaveChangesAsync();

        // Generate JWT token and return
        var token = GenerateJwtToken(user);
        var expireMinutes = int.Parse(_configuration["Jwt:ExpireMinutes"] ?? "60");

        return Ok(new LoginResponse
        {
            Token = token,
            ExpiresAt = DateTime.UtcNow.AddMinutes(expireMinutes),
            User = MapToUserDto(user)
        });
    }

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        // Find user by TCKN or Email
        var user = await _context.Users
            .FirstOrDefaultAsync(u => 
                (u.TCKN == request.Identifier || u.Email == request.Identifier) && u.IsActive);

        if (user == null)
        {
            return Unauthorized(new { message = "Geçersiz kullanıcı bilgileri" });
        }

        // Verify password
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Geçersiz kullanıcı bilgileri" });
        }

        // Generate JWT token
        var token = GenerateJwtToken(user);
        var expireMinutes = int.Parse(_configuration["Jwt:ExpireMinutes"] ?? "60");

        return Ok(new LoginResponse
        {
            Token = token,
            ExpiresAt = DateTime.UtcNow.AddMinutes(expireMinutes),
            User = MapToUserDto(user)
        });
    }

    private string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expireMinutes = int.Parse(_configuration["Jwt:ExpireMinutes"] ?? "60");

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim("TCKN", user.TCKN)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expireMinutes),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static UserDto MapToUserDto(User user)
    {
        return new UserDto
        {
            Id = user.Id,
            TCKN = user.TCKN,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            FullName = user.FullName,
            PhoneNumber = user.PhoneNumber,
            Role = user.Role.ToString(),
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt
        };
    }

    private static string GenerateAccountNumber(int userId)
    {
        var random = new Random();
        var number = random.Next(10000000, 99999999);
        return $"TR{userId:D3}{number:D8}";
    }
}

