# 🏗️ Backend Mimari Kılavuzu

## 📋 KATMANLAR (Sırayla)

```
1. Models/          → Entity modelleri (Veritabanı tabloları)
2. DTOs/            → Data Transfer Objects (API request/response)
3. Data/            → DbContext ve Database yapılandırması
4. Controllers/     → API endpoint'leri
5. Program.cs       → Uygulama yapılandırması
```

---

## ✅ STANDART KULLANIM

### **1. Model Oluştur (Veritabanı Entity)**

```csharp
// Models/Notification.cs
using System.ComponentModel.DataAnnotations;

namespace VarlikYonetim.API.Models;

public class Notification
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [StringLength(1000)]
    public string Message { get; set; } = string.Empty;

    public bool IsRead { get; set; } = false;

    public int UserId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public virtual User User { get; set; } = null!;
}
```

**Kural:** Model sadece veritabanı yapısını tanımlar, başka bir şey yapmaz!

---

### **2. DbContext'e Ekle**

```csharp
// Data/ApplicationDbContext.cs
public class ApplicationDbContext : DbContext
{
    // ... mevcut DbSet'ler
    
    public DbSet<Notification> Notifications { get; set; }  // ← Yeni ekle

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ... mevcut konfigürasyonlar

        // Notification configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasIndex(e => e.UserId);
            
            entity.HasOne(n => n.User)
                .WithMany()
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
```

---

### **3. DTO Oluştur (API Request/Response)**

```csharp
// DTOs/NotificationDTOs.cs
using System.ComponentModel.DataAnnotations;

namespace VarlikYonetim.API.DTOs;

// Request DTO
public class CreateNotificationRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [StringLength(1000)]
    public string Message { get; set; } = string.Empty;
}

// Response DTO
public class NotificationDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
}
```

**Kural:** DTO sadece API'den gelen/giden veriyi tanımlar!

---

### **4. Controller Oluştur (API Endpoint)**

```csharp
// Controllers/NotificationsController.cs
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
[Authorize]  // ← Tüm endpoint'ler authenticated
public class NotificationsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public NotificationsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/notifications
    [HttpGet]
    public async Task<ActionResult<List<NotificationDto>>> GetMyNotifications()
    {
        var userId = GetCurrentUserId();

        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => MapToDto(n))
            .ToListAsync();

        return Ok(notifications);
    }

    // POST: api/notifications
    [HttpPost]
    public async Task<ActionResult<NotificationDto>> CreateNotification(
        [FromBody] CreateNotificationRequest request)
    {
        var userId = GetCurrentUserId();

        var notification = new Notification
        {
            Title = request.Title,
            Message = request.Message,
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetMyNotifications), 
            new { id = notification.Id }, 
            MapToDto(notification));
    }

    // PUT: api/notifications/{id}/read
    [HttpPut("{id}/read")]
    public async Task<ActionResult<NotificationDto>> MarkAsRead(int id)
    {
        var userId = GetCurrentUserId();

        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == id && n.UserId == userId);

        if (notification == null)
        {
            return NotFound(new { message = "Bildirim bulunamadı" });
        }

        notification.IsRead = true;
        await _context.SaveChangesAsync();

        return Ok(MapToDto(notification));
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(userIdClaim?.Value ?? "0");
    }

    private static NotificationDto MapToDto(Notification notification)
    {
        return new NotificationDto
        {
            Id = notification.Id,
            Title = notification.Title,
            Message = notification.Message,
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt
        };
    }
}
```

---

## 📖 KATMAN DETAYLARI

### **1. Models (Entity Modelleri)**

**Görevi:** Veritabanı tablolarını temsil eder.

**Özellikler:**
- `[Key]` → Primary key
- `[Required]` → Zorunlu alan
- `[StringLength]` → Maksimum uzunluk
- Navigation properties → İlişkiler (User, Account, vb.)
- Enum'lar → Sabit değerler (UserRole, AccountType, vb.)

**Örnek:**
```csharp
public class User
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(11, MinimumLength = 11)]
    public string TCKN { get; set; } = string.Empty;

    // Navigation property
    public virtual ICollection<Account> Accounts { get; set; } = new List<Account>();
}
```

---

### **2. DTOs (Data Transfer Objects)**

**Görevi:** API'den gelen/giden veriyi tanımlar.

**Türler:**
- **Request DTO:** API'ye gönderilen veri (`RegisterRequest`, `CreateAccountRequest`)
- **Response DTO:** API'den dönen veri (`UserDto`, `AccountDto`)

**Kural:** 
- Model'deki hassas bilgileri (PasswordHash) DTO'da gösterme
- Sadece gerekli alanları içer
- Validation attribute'ları kullan

**Örnek:**
```csharp
// Request
public class CreateAccountRequest
{
    [Required]
    public string AccountName { get; set; } = string.Empty;
    
    [Required]
    public AccountType AccountType { get; set; }
}

// Response
public class AccountDto
{
    public int Id { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public decimal Balance { get; set; }
    // PasswordHash YOK! (Güvenlik)
}
```

---

### **3. Data (DbContext)**

**Görevi:** Veritabanı bağlantısı ve yapılandırması.

**İçerik:**
- `DbSet<T>` → Tablolar
- `OnModelCreating()` → İlişkiler, indexler, unique constraint'ler

**Örnek:**
```csharp
public class ApplicationDbContext : DbContext
{
    public DbSet<User> Users { get; set; }
    public DbSet<Account> Accounts { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Unique index
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.TCKN).IsUnique();
            entity.HasIndex(e => e.Email).IsUnique();
        });

        // Relationship
        modelBuilder.Entity<Account>(entity =>
        {
            entity.HasOne(a => a.User)
                .WithMany(u => u.Accounts)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
```

---

### **4. Controllers (API Endpoints)**

**Görevi:** HTTP isteklerini işler, veritabanı işlemlerini yapar.

**Yapı:**
- `[ApiController]` → API controller olduğunu belirtir
- `[Route("api/[controller]")]` → Route tanımı
- `[Authorize]` → Authentication gerektirir
- `[Authorize(Roles = "Admin")]` → Admin rolü gerektirir

**HTTP Metodları:**
- `[HttpGet]` → Veri çekme
- `[HttpPost]` → Veri oluşturma
- `[HttpPut]` → Veri güncelleme
- `[HttpDelete]` → Veri silme

**Örnek:**
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    [HttpGet]
    public async Task<ActionResult<List<AccountDto>>> GetMyAccounts()
    {
        var userId = GetCurrentUserId();
        // ... veri çekme
    }
}
```

---

### **5. Program.cs (Uygulama Yapılandırması)**

**Görevi:** Uygulama servislerini ve middleware'leri yapılandırır.

**İçerik:**
- Database bağlantısı
- JWT Authentication
- CORS
- Swagger
- Middleware pipeline

**Örnek:**
```csharp
var builder = WebApplication.CreateBuilder(args);

// Database
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// JWT
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(/* ... */);

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

---

## 🆕 YENİ ÖZELLİK EKLEME ADIMLARI

### **Örnek: "Bildirimler" özelliği ekle**

#### **Adım 1: Model Oluştur**

```csharp
// Models/Notification.cs
public class Notification
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
    
    public int UserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public virtual User User { get; set; } = null!;
}
```

#### **Adım 2: DbContext'e Ekle**

```csharp
// Data/ApplicationDbContext.cs
public DbSet<Notification> Notifications { get; set; }

protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // ... mevcut konfigürasyonlar
    
    modelBuilder.Entity<Notification>(entity =>
    {
        entity.HasOne(n => n.User)
            .WithMany()
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    });
}
```

#### **Adım 3: DTO Oluştur**

```csharp
// DTOs/NotificationDTOs.cs
public class CreateNotificationRequest
{
    [Required]
    public string Title { get; set; } = string.Empty;
}

public class NotificationDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
```

#### **Adım 4: Controller Oluştur**

```csharp
// Controllers/NotificationsController.cs
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    [HttpGet]
    public async Task<ActionResult<List<NotificationDto>>> GetMyNotifications()
    {
        // ... implementasyon
    }
}
```

#### **Adım 5: Migration Oluştur**

```bash
# Migration oluştur
dotnet ef migrations add AddNotifications

# Veritabanına uygula
dotnet ef database update
```

**Toplam: 4 dosya + 1 migration!** ✅

---

## 🔄 MEVCUT ÖZELLİĞİ DEĞİŞTİRME

### **Örnek: Account model'ine yeni alan ekle**

#### **Adım 1: Model'i Güncelle**

```csharp
// Models/Account.cs
public class Account
{
    // ... mevcut alanlar
    
    // YENİ ALAN
    [StringLength(500)]
    public string? Description { get; set; }  // ← Yeni ekle
}
```

#### **Adım 2: DTO'yu Güncelle**

```csharp
// DTOs/AccountDTOs.cs
public class CreateAccountRequest
{
    // ... mevcut alanlar
    
    public string? Description { get; set; }  // ← Yeni ekle
}

public class AccountDto
{
    // ... mevcut alanlar
    
    public string? Description { get; set; }  // ← Yeni ekle
}
```

#### **Adım 3: Controller'ı Güncelle**

```csharp
// Controllers/AccountsController.cs
[HttpPost]
public async Task<ActionResult<AccountDto>> CreateAccount(
    [FromBody] CreateAccountRequest request)
{
    var account = new Account
    {
        // ... mevcut alanlar
        Description = request.Description,  // ← Yeni ekle
    };
    
    // ...
}

private static AccountDto MapToAccountDto(Account account)
{
    return new AccountDto
    {
        // ... mevcut alanlar
        Description = account.Description,  // ← Yeni ekle
    };
}
```

#### **Adım 4: Migration Oluştur**

```bash
dotnet ef migrations add AddDescriptionToAccount
dotnet ef database update
```

**Toplam: 3 dosya güncelleme + 1 migration!** ✅

---

## 🔐 AUTHENTICATION & AUTHORIZATION

### **JWT Authentication**

**Yapılandırma (Program.cs):**
```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });
```

**Token Oluşturma (AuthController):**
```csharp
private string GenerateJwtToken(User user)
{
    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
    var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role.ToString())
    };

    var token = new JwtSecurityToken(
        issuer: _configuration["Jwt:Issuer"],
        audience: _configuration["Jwt:Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(60),
        signingCredentials: credentials
    );

    return new JwtSecurityTokenHandler().WriteToken(token);
}
```

**Kullanım (Controller):**
```csharp
[Authorize]  // ← Tüm endpoint'ler authenticated
public class AccountsController : ControllerBase
{
    [Authorize(Roles = "Admin")]  // ← Sadece Admin
    [HttpGet("all")]
    public async Task<ActionResult> GetAllAccounts()
    {
        // ...
    }
}
```

**Kullanıcı Bilgisi Alma:**
```csharp
private int GetCurrentUserId()
{
    var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
    return int.Parse(userIdClaim?.Value ?? "0");
}

private bool IsAdmin()
{
    return User.IsInRole("Admin");
}
```

---

## 🗄️ DATABASE MIGRATIONS

### **Migration Oluşturma**

```bash
# Yeni migration oluştur
dotnet ef migrations add MigrationAdi

# Örnek
dotnet ef migrations add AddNotifications
```

### **Migration Uygulama**

```bash
# Veritabanına uygula
dotnet ef database update

# Belirli bir migration'a geri dön
dotnet ef database update PreviousMigrationName
```

### **Migration Silme**

```bash
# Son migration'ı sil
dotnet ef migrations remove

# Dikkat: Veritabanında değişiklik yapılmışsa önce geri alın!
```

### **Migration Sıfırlama**

```bash
# Tüm migration'ları sil ve sıfırdan başla
dotnet ef database drop
dotnet ef migrations remove
dotnet ef migrations add InitialCreate
dotnet ef database update
```

---

## 📊 VERİTABANI İLİŞKİLERİ

### **One-to-Many (Bir-Çok)**

```csharp
// User → Accounts (Bir kullanıcının birden fazla hesabı)
modelBuilder.Entity<User>(entity =>
{
    entity.HasMany(u => u.Accounts)
        .WithOne(a => a.User)
        .HasForeignKey(a => a.UserId)
        .OnDelete(DeleteBehavior.Cascade);
});
```

### **Many-to-One (Çok-Bir)**

```csharp
// Transaction → Account (Bir işlemin bir kaynak hesabı)
modelBuilder.Entity<Transaction>(entity =>
{
    entity.HasOne(t => t.SourceAccount)
        .WithMany(a => a.OutgoingTransactions)
        .HasForeignKey(t => t.SourceAccountId)
        .OnDelete(DeleteBehavior.Restrict);
});
```

### **Delete Behaviors**

- `Cascade` → Üst kayıt silinince alt kayıtlar da silinir
- `Restrict` → Alt kayıt varsa üst kayıt silinemez
- `SetNull` → Üst kayıt silinince alt kayıttaki foreign key null olur

---

## 🔍 VERİTABANI SORGULAMA

### **Temel Sorgular**

```csharp
// Tüm kayıtlar
var users = await _context.Users.ToListAsync();

// Filtreleme
var activeUsers = await _context.Users
    .Where(u => u.IsActive)
    .ToListAsync();

// Sıralama
var users = await _context.Users
    .OrderByDescending(u => u.CreatedAt)
    .ToListAsync();

// Include (İlişkili veriler)
var account = await _context.Accounts
    .Include(a => a.User)
    .FirstOrDefaultAsync(a => a.Id == id);
```

### **Pagination**

```csharp
var page = 1;
var pageSize = 10;

var transactions = await _context.Transactions
    .OrderByDescending(t => t.CreatedAt)
    .Skip((page - 1) * pageSize)
    .Take(pageSize)
    .ToListAsync();

var totalCount = await _context.Transactions.CountAsync();
```

### **Select (DTO Mapping)**

```csharp
var accounts = await _context.Accounts
    .Where(a => a.UserId == userId)
    .Select(a => new AccountDto
    {
        Id = a.Id,
        AccountNumber = a.AccountNumber,
        Balance = a.Balance
    })
    .ToListAsync();
```

---

## 🛡️ VALIDATION

### **Model Validation**

```csharp
public class CreateAccountRequest
{
    [Required(ErrorMessage = "Hesap adı zorunludur")]
    [StringLength(100, ErrorMessage = "Hesap adı en fazla 100 karakter olabilir")]
    public string AccountName { get; set; } = string.Empty;

    [Required]
    [Range(0, 3, ErrorMessage = "Geçersiz hesap türü")]
    public AccountType AccountType { get; set; }
}
```

### **Controller Validation**

```csharp
[HttpPost]
public async Task<ActionResult> CreateAccount(
    [FromBody] CreateAccountRequest request)
{
    if (!ModelState.IsValid)
    {
        return BadRequest(ModelState);
    }
    
    // ... işlem
}
```

---

## 🧪 SEED DATA (Test Verileri)

### **DbSeeder Kullanımı**

```csharp
// Data/DbSeeder.cs
public static class DbSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        if (context.Users.Any())
        {
            return;  // Zaten veri var
        }

        // Admin kullanıcı
        var admin = new User
        {
            TCKN = "11111111111",
            Email = "admin@varlikyonetim.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            FirstName = "Admin",
            LastName = "User",
            Role = UserRole.Admin,
            IsActive = true
        };

        context.Users.Add(admin);
        await context.SaveChangesAsync();
    }
}
```

**Program.cs'de Çağırma:**
```csharp
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    await dbContext.Database.MigrateAsync();
    await DbSeeder.SeedAsync(dbContext);
}
```

---

## 📝 HTTP RESPONSE PATTERNS

### **Başarılı Yanıtlar**

```csharp
// 200 OK
return Ok(data);

// 201 Created
return CreatedAtAction(nameof(GetAccount), new { id = account.Id }, account);

// 204 No Content
return NoContent();
```

### **Hata Yanıtları**

```csharp
// 400 Bad Request
return BadRequest(new { message = "Geçersiz veri" });

// 401 Unauthorized
return Unauthorized(new { message = "Giriş yapmanız gerekiyor" });

// 403 Forbidden
return Forbid();

// 404 Not Found
return NotFound(new { message = "Kayıt bulunamadı" });
```

---

## 🔧 YAYGIN İŞLEMLER

### **Kullanıcı ID Alma**

```csharp
private int GetCurrentUserId()
{
    var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
    return int.Parse(userIdClaim?.Value ?? "0");
}
```

### **Admin Kontrolü**

```csharp
private bool IsAdmin()
{
    return User.IsInRole("Admin");
}

// Veya
var isAdmin = User.IsInRole("Admin");
```

### **Sahiplik Kontrolü**

```csharp
var account = await _context.Accounts.FindAsync(id);
var userId = GetCurrentUserId();
var isAdmin = User.IsInRole("Admin");

if (account.UserId != userId && !isAdmin)
{
    return Forbid();
}
```

---

## 📋 KURALLAR

1. ✅ **Model oluştur** → Veritabanı entity tanımı
2. ✅ **DbContext'e ekle** → DbSet ve ilişki yapılandırması
3. ✅ **DTO oluştur** → Request/Response tanımları
4. ✅ **Controller oluştur** → API endpoint'leri
5. ✅ **Migration oluştur** → Veritabanı değişiklikleri
6. ❌ **Controller'da doğrudan Model döndürme** → DTO kullan
7. ❌ **PasswordHash'i DTO'da gösterme** → Güvenlik
8. ❌ **Migration'ı manuel düzenleme** → Yeni migration oluştur

---

## 🎯 ÖRNEK: TAM AKIŞ

### **Yeni Özellik: "Kategoriler"**

#### **1. Model**
```csharp
// Models/Category.cs
public class Category
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    public int UserId { get; set; }
    public virtual User User { get; set; } = null!;
}
```

#### **2. DbContext**
```csharp
public DbSet<Category> Categories { get; set; }

modelBuilder.Entity<Category>(entity =>
{
    entity.HasOne(c => c.User)
        .WithMany()
        .HasForeignKey(c => c.UserId);
});
```

#### **3. DTO**
```csharp
public class CreateCategoryRequest
{
    [Required]
    public string Name { get; set; } = string.Empty;
}

public class CategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}
```

#### **4. Controller**
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CategoriesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    [HttpGet]
    public async Task<ActionResult<List<CategoryDto>>> GetMyCategories()
    {
        var userId = GetCurrentUserId();
        var categories = await _context.Categories
            .Where(c => c.UserId == userId)
            .Select(c => new CategoryDto { Id = c.Id, Name = c.Name })
            .ToListAsync();
        return Ok(categories);
    }
}
```

#### **5. Migration**
```bash
dotnet ef migrations add AddCategories
dotnet ef database update
```

**Toplam: 4 dosya + 1 migration!** ✅

---

**Bu standartları takip et, her özellik tutarlı ve bakımı kolay olur!** 🎯

