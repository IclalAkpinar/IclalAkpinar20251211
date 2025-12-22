# 📦 MIGRATIONS REHBERİ

## ❓ MIGRATIONS NEDİR?

**Migrations (Göçler)**, veritabanı şemasını (yapısını) kod olarak yönetmenizi sağlayan bir sistemdir.

### Basit Açıklama

```
Model (C#) → Migration (SQL) → Veritabanı
```

1. **Model'i değiştirirsin** (C# kodunda)
2. **Migration oluşturursun** (Entity Framework otomatik SQL üretir)
3. **Migration'ı uygularsın** (Veritabanı güncellenir)

---

## 🎯 NEDEN KULLANILIR?

### ❌ Migrations Olmadan (Manuel Yöntem)

```sql
-- Her değişiklikte manuel SQL yazman gerekir
CREATE TABLE Users (
    Id INT PRIMARY KEY,
    TCKN VARCHAR(11),
    Email VARCHAR(100)
);

-- Yeni alan eklemek için
ALTER TABLE Users ADD COLUMN PhoneNumber VARCHAR(15);

-- Her geliştirici farklı SQL yazabilir
-- Hangi SQL'in çalıştırıldığını bilmek zor
-- Production'da hata riski yüksek
```

**Sorunlar:**
- ❌ Her geliştirici farklı SQL yazabilir
- ❌ Hangi değişikliklerin yapıldığını takip etmek zor
- ❌ Production'da hata riski yüksek
- ❌ Geri alma zor

### ✅ Migrations ile (Otomatik Yöntem)

```csharp
// 1. Model'i değiştir
public class User
{
    public int Id { get; set; }
    public string TCKN { get; set; }
    public string Email { get; set; }
    public string? PhoneNumber { get; set; }  // ← Yeni alan
}

// 2. Migration oluştur
dotnet ef migrations add AddPhoneNumberToUser

// 3. Uygula
dotnet ef database update
```

**Avantajlar:**
- ✅ Tüm değişiklikler kod olarak saklanır
- ✅ Versiyon kontrolü (Git) ile takip edilir
- ✅ Her geliştirici aynı migration'ı çalıştırır
- ✅ Production'da güvenli
- ✅ Geri alma kolay

---

## 📊 MIGRATIONS NASIL ÇALIŞIR?

### 1. Model Değişikliği

```csharp
// Models/User.cs
public class User
{
    public int Id { get; set; }
    public string TCKN { get; set; }
    public string Email { get; set; }
    // Yeni alan ekle
    public string? PhoneNumber { get; set; }  // ← YENİ
}
```

### 2. Migration Oluşturma

```bash
dotnet ef migrations add AddPhoneNumberToUser
```

**Ne Olur?**
- Entity Framework, Model'i analiz eder
- Önceki migration ile karşılaştırır
- Farkları tespit eder
- SQL komutlarını otomatik üretir

**Oluşturulan Dosya:**
```csharp
// Migrations/20251211195342_AddPhoneNumberToUser.cs
public partial class AddPhoneNumberToUser : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Veritabanına uygulanacak değişiklikler
        migrationBuilder.AddColumn<string>(
            name: "PhoneNumber",
            table: "Users",
            type: "character varying(15)",
            maxLength: 15,
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Geri alma işlemi
        migrationBuilder.DropColumn(
            name: "PhoneNumber",
            table: "Users");
    }
}
```

### 3. Migration Uygulama

```bash
dotnet ef database update
```

**Ne Olur?**
- Entity Framework, `Up()` metodunu çalıştırır
- SQL komutları veritabanına uygulanır
- `__EFMigrationsHistory` tablosuna kaydedilir

**SQL Çıktısı:**
```sql
ALTER TABLE "Users" ADD COLUMN "PhoneNumber" character varying(15) NULL;
```

---

## 🔍 MIGRATION DOSYASI YAPISI

### Örnek: InitialCreate Migration

```csharp
public partial class InitialCreate : Migration
{
    // ✅ UP: İleri (Veritabanına uygula)
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Tablo oluştur
        migrationBuilder.CreateTable(
            name: "Users",
            columns: table => new
            {
                Id = table.Column<int>(...),
                TCKN = table.Column<string>(...),
                Email = table.Column<string>(...)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Users", x => x.Id);
            });

        // Index oluştur
        migrationBuilder.CreateIndex(
            name: "IX_Users_Email",
            table: "Users",
            column: "Email",
            unique: true);
    }

    // ⬇️ DOWN: Geri (Geri al)
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Tabloyu sil
        migrationBuilder.DropTable(name: "Users");
    }
}
```

**İki Metod:**
- `Up()` → İleri (Veritabanına uygula)
- `Down()` → Geri (Geri al)

---

## 📝 MIGRATIONS KOMUTLARI

### Migration Oluşturma

```bash
# Yeni migration oluştur
dotnet ef migrations add MigrationAdi

# Örnek
dotnet ef migrations add AddPhoneNumberToUser
dotnet ef migrations add AddNotificationsTable
```

**Kural:** Migration adı açıklayıcı olmalı (ne yaptığını anlatmalı)

### Migration Uygulama

```bash
# Tüm bekleyen migration'ları uygula
dotnet ef database update

# Belirli bir migration'a geri dön
dotnet ef database update PreviousMigrationName

# Örnek
dotnet ef database update InitialCreate
```

### Migration Silme

```bash
# Son migration'ı sil (henüz uygulanmamışsa)
dotnet ef migrations remove

# Dikkat: Veritabanında uygulanmışsa önce geri al!
```

### Migration Listesi

```bash
# Uygulanan migration'ları listele
dotnet ef migrations list
```

---

## 🎯 KULLANIM SENARYOLARI

### Senaryo 1: Yeni Tablo Ekleme

```csharp
// 1. Model oluştur
public class Notification
{
    public int Id { get; set; }
    public string Title { get; set; }
    public int UserId { get; set; }
}

// 2. DbContext'e ekle
public DbSet<Notification> Notifications { get; set; }

// 3. Migration oluştur
dotnet ef migrations add AddNotificationsTable

// 4. Uygula
dotnet ef database update
```

### Senaryo 2: Yeni Alan Ekleme

```csharp
// 1. Model'e alan ekle
public class User
{
    // ... mevcut alanlar
    public string? PhoneNumber { get; set; }  // ← YENİ
}

// 2. Migration oluştur
dotnet ef migrations add AddPhoneNumberToUser

// 3. Uygula
dotnet ef database update
```

### Senaryo 3: Alan Silme

```csharp
// 1. Model'den alanı kaldır
public class User
{
    // public string? PhoneNumber { get; set; }  // ← SİL
}

// 2. Migration oluştur
dotnet ef migrations add RemovePhoneNumberFromUser

// 3. Uygula
dotnet ef database update
```

### Senaryo 4: İlişki Ekleme

```csharp
// 1. Model'e navigation property ekle
public class User
{
    public virtual ICollection<Notification> Notifications { get; set; }
}

// 2. DbContext'te ilişki yapılandır
modelBuilder.Entity<Notification>(entity =>
{
    entity.HasOne(n => n.User)
        .WithMany(u => u.Notifications)
        .HasForeignKey(n => n.UserId);
});

// 3. Migration oluştur
dotnet ef migrations add AddUserNotificationsRelationship

// 4. Uygula
dotnet ef database update
```

---

## ⚠️ ÖNEMLİ NOTLAR

### 1. Migration'ları Git'e Commit Et

```bash
# Migration dosyalarını Git'e ekle
git add Migrations/
git commit -m "Add PhoneNumber to User"
```

**Neden?**
- Tüm geliştiriciler aynı migration'ı çalıştırır
- Production'da aynı değişiklikler uygulanır

### 2. Migration'ı Uyguladıktan Sonra Silme

```bash
# ❌ YANLIŞ: Uygulanmış migration'ı silme
dotnet ef migrations remove  # ← TEHLİKELİ!

# ✅ DOĞRU: Yeni migration oluştur
dotnet ef migrations add FixSomething
```

### 3. Production'da Dikkatli Ol

```bash
# Production'da migration uygulamadan önce:
# 1. Backup al
# 2. Test ortamında dene
# 3. Migration'ı incele
# 4. Sonra uygula
```

### 4. Migration Adlandırma

```bash
# ✅ İYİ: Açıklayıcı
dotnet ef migrations add AddPhoneNumberToUser
dotnet ef migrations add CreateNotificationsTable
dotnet ef migrations add AddIndexToEmail

# ❌ KÖTÜ: Belirsiz
dotnet ef migrations add Migration1
dotnet ef migrations add Update
dotnet ef migrations add Fix
```

---

## 🔄 MIGRATION SÜRECİ

### Development Ortamı

```
1. Model'i değiştir
   ↓
2. Migration oluştur
   dotnet ef migrations add MigrationAdi
   ↓
3. Migration'ı incele
   Migrations/...MigrationAdi.cs
   ↓
4. Migration'ı uygula
   dotnet ef database update
   ↓
5. Test et
   ↓
6. Git'e commit et
```

### Production Ortamı

```
1. Git'ten migration'ları çek
   git pull
   ↓
2. Backup al
   pg_dump database_name > backup.sql
   ↓
3. Migration'ları uygula
   dotnet ef database update
   ↓
4. Kontrol et
```

---

## 🛠️ SORUN GİDERME

### Migration Hatası

```bash
# Migration'ı geri al
dotnet ef database update PreviousMigrationName

# Migration'ı sil
dotnet ef migrations remove

# Yeni migration oluştur
dotnet ef migrations add FixedMigration
```

### Veritabanı ve Model Uyumsuzluğu

```bash
# Tüm migration'ları sıfırla (DİKKAT: Veri kaybı!)
dotnet ef database drop
dotnet ef migrations remove
dotnet ef migrations add InitialCreate
dotnet ef database update
```

### Migration Zaten Uygulanmış Hatası

```bash
# Migration geçmişini kontrol et
dotnet ef migrations list

# Manuel olarak migration geçmişini düzenle (TEHLİKELİ!)
# __EFMigrationsHistory tablosunu kontrol et
```

---

## 📊 MIGRATION ÖRNEKLERİ

### Örnek 1: InitialCreate (İlk Migration)

```csharp
// Tüm tabloları oluşturur
migrationBuilder.CreateTable("Users", ...);
migrationBuilder.CreateTable("Accounts", ...);
migrationBuilder.CreateTable("Transactions", ...);
migrationBuilder.CreateIndex("IX_Users_Email", ...);
```

### Örnek 2: AddPhoneNumberToUser

```csharp
// Users tablosuna PhoneNumber alanı ekler
migrationBuilder.AddColumn<string>(
    name: "PhoneNumber",
    table: "Users",
    type: "character varying(15)",
    nullable: true);
```

### Örnek 3: AddNotificationsTable

```csharp
// Notifications tablosunu oluşturur
migrationBuilder.CreateTable(
    name: "Notifications",
    columns: table => new
    {
        Id = table.Column<int>(...),
        Title = table.Column<string>(...),
        UserId = table.Column<int>(...)
    },
    constraints: table =>
    {
        table.PrimaryKey("PK_Notifications", x => x.Id);
        table.ForeignKey(
            name: "FK_Notifications_Users_UserId",
            column: x => x.UserId,
            principalTable: "Users",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade);
    });
```

---

## ✅ ÖZET

### Migrations Nedir?
- Veritabanı şemasını kod olarak yönetme sistemi
- Model değişikliklerini SQL'e çevirme
- Versiyon kontrolü ile takip

### Neden Kullanılır?
- ✅ Otomatik SQL üretimi
- ✅ Versiyon kontrolü
- ✅ Güvenli değişiklikler
- ✅ Geri alma kolaylığı
- ✅ Takım çalışması

### Nasıl Kullanılır?
1. Model'i değiştir
2. `dotnet ef migrations add MigrationAdi`
3. `dotnet ef database update`

**Migrations = Veritabanı değişikliklerinin kod versiyonu!** 🎯

