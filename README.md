# 💰 Varlık Yönetim Sistemi

Kullanıcıların kişisel bilgilerini ve hesap bilgilerini güvenli bir şekilde yönetmelerini sağlayan, kullanıcılar arasında para transferi yapabilen bir finansal yönetim platformu.

## 📋 İçindekiler

- [Özellikler](#-özellikler)
- [Teknolojiler](#-teknolojiler)
- [Gereksinimler](#-gereksinimler)
- [Kurulum](#-kurulum)
- [Çalıştırma](#-çalıştırma)
- [Test Verileri](#-test-verileri)
- [API Dokümantasyonu](#-api-dokümantasyonu)
- [Proje Yapısı](#-proje-yapısı)
- [Özellikler Detay](#-özellikler-detay)

---

## ✨ Özellikler

### Kullanıcı Yönetimi
- ✅ Kullanıcı girişi (TCKN veya E-posta ile)
- ✅ Kullanıcı kaydı
- ✅ Profil yönetimi (görüntüleme ve güncelleme)
- ✅ JWT tabanlı kimlik doğrulama

### Hesap Yönetimi
- ✅ Birden fazla hesap oluşturma
- ✅ Hesap türleri (Vadesiz, Vadeli, Birikim, Yatırım)
- ✅ Hesap bakiyesi görüntüleme
- ✅ Hesap durumu yönetimi (Aktif/Pasif)
- ✅ Hesap detayları ve hareket geçmişi

### Para Transferi
- ✅ Kullanıcılar arası para transferi
- ✅ Para yatırma işlemleri
- ✅ Para çekme işlemleri
- ✅ İşlem geçmişi görüntüleme
- ✅ Filtreleme ve arama özellikleri

### Admin Paneli
- ✅ Tüm kullanıcıları görüntüleme
- ✅ Tüm hesapları görüntüleme
- ✅ Tüm işlemleri görüntüleme
- ✅ Kullanıcı durumu yönetimi
- ✅ Hesap durumu yönetimi
- ✅ İşlem iptal etme

---

## 🛠️ Teknolojiler

### Backend
- **.NET 10.0** - Web API framework
- **ASP.NET Core Web API** - RESTful API geliştirme
- **PostgreSQL** - İlişkisel veritabanı
- **Entity Framework Core 10.0** - ORM (Object-Relational Mapping)
- **JWT (JSON Web Token)** - Kimlik doğrulama
- **BCrypt.Net** - Şifre hashleme
- **Swagger/OpenAPI** - API dokümantasyonu

### Frontend
- **React 19.2** - UI kütüphanesi
- **TypeScript** - Tip güvenli JavaScript
- **Vite** - Build tool ve dev server
- **React Router DOM 7.11** - Client-side routing
- **Ant Design 5.29** - UI component library
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Axios** - HTTP client
- **Day.js** - Tarih işleme

---

## 📦 Gereksinimler

### Backend
- [.NET 10.0 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) veya üzeri
- [PostgreSQL](https://www.postgresql.org/download/) 12 veya üzeri
- [PostgreSQL Client Tools](https://www.postgresql.org/download/) (psql)

### Frontend
- [Node.js](https://nodejs.org/) 18 veya üzeri
- [npm](https://www.npmjs.com/) veya [yarn](https://yarnpkg.com/)

---

## 🚀 Kurulum

### 1. Projeyi İndirin

```bash
git clone <https://github.com/IclalAkpinar/IclalAkpinar20251211.git>
cd IclalAkpinar20251211
```

### 2. Veritabanı Kurulumu

#### PostgreSQL Veritabanı Oluşturma

```bash
# PostgreSQL'e bağlanın
psql -U postgres

# Veritabanı oluşturun
CREATE DATABASE VarlikYonetimDB;

# Çıkış yapın
\q
```

#### Connection String Ayarlama

`backend/VarlikYonetim.API/appsettings.json` dosyasını düzenleyin:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=VarlikYonetimDB;Username=postgres;Password=your_password"
  }
}
```

**Not:** `Username` ve `Password` değerlerini kendi PostgreSQL kullanıcı bilgilerinizle değiştirin.

### 3. Backend Kurulumu

```bash
# Backend klasörüne gidin
cd backend/VarlikYonetim.API

# NuGet paketlerini yükleyin
dotnet restore

# Veritabanı migration'larını çalıştırın
dotnet ef database update

# Veya migration oluşturmak için:
# dotnet ef migrations add InitialCreate
# dotnet ef database update
```

**Not:** Eğer `dotnet ef` komutu bulunamazsa:

```bash
dotnet tool install --global dotnet-ef
```

### 4. Frontend Kurulumu

```bash
# Frontend klasörüne gidin
cd frontend

# Bağımlılıkları yükleyin
npm install
```

---

## ▶️ Çalıştırma

### Backend Çalıştırma

```bash
# Backend klasörüne gidin
cd backend/VarlikYonetim.API

# Uygulamayı çalıştırın
dotnet run
```

Backend varsayılan olarak şu adreste çalışır:
- **HTTP:** `http://localhost:5161`
- **Swagger UI:** `http://localhost:5161/swagger`

### Frontend Çalıştırma

```bash
# Frontend klasörüne gidin
cd frontend

# Development server'ı başlatın
npm run dev
```

Frontend varsayılan olarak şu adreste çalışır:
- **Development:** `http://localhost:5173` veya `http://localhost:5174`

### Production Build

```bash
# Frontend için production build
cd frontend
npm run build

# Build çıktısı `frontend/dist` klasöründe oluşur
```

---

## 🧪 Test Verileri

Uygulama ilk çalıştırıldığında otomatik olarak test verileri oluşturulur:

### Admin Kullanıcı
- **TCKN:** `11111111111`
- **E-posta:** `admin@varlikyonetim.com`
- **Şifre:** `Admin123!`
- **Rol:** Admin

### Test Kullanıcıları
- **TCKN:** `12345678901`
- **E-posta:** `ahmet.yilmaz@email.com`
- **Şifre:** `User123!`
- **Rol:** User

- **TCKN:** `98765432109`
- **E-posta:** `ayse.demir@email.com`
- **Şifre:** `User123!`
- **Rol:** User

### Test Hesapları
Her kullanıcı için otomatik olarak örnek hesaplar oluşturulur:
- Vadesiz Hesap
- Vadeli Hesap
- Birikim Hesabı

### Test İşlemleri
Örnek transfer, para yatırma ve para çekme işlemleri oluşturulur.

---

## 📚 API Dokümantasyonu

### Swagger UI

Backend çalıştıktan sonra Swagger UI'ya erişebilirsiniz:

```
http://localhost:5161/swagger
```

### API Endpoints

#### Authentication
- `POST /api/auth/login` - Kullanıcı girişi
- `POST /api/auth/register` - Kullanıcı kaydı

#### Users
- `GET /api/users/profile` - Kullanıcı profili (Authenticated)
- `PUT /api/users/profile` - Profil güncelleme (Authenticated)
- `GET /api/users/all` - Tüm kullanıcılar (Admin only)
- `PUT /api/users/{id}/status` - Kullanıcı durumu değiştir (Admin only)

#### Accounts
- `GET /api/accounts` - Kullanıcının hesapları (Authenticated)
- `GET /api/accounts/{id}` - Hesap detayı (Authenticated)
- `POST /api/accounts` - Yeni hesap oluştur (Authenticated)
- `PUT /api/accounts/{id}/status` - Hesap durumu değiştir (Authenticated)
- `GET /api/accounts/search/{accountNumber}` - Hesap numarası ile ara (Authenticated)
- `GET /api/accounts/all` - Tüm hesaplar (Admin only)

#### Transactions
- `GET /api/transactions` - Kullanıcının işlemleri (Authenticated)
- `POST /api/transactions/transfer` - Para transferi (Authenticated)
- `POST /api/transactions/deposit` - Para yatırma (Authenticated)
- `POST /api/transactions/withdraw` - Para çekme (Authenticated)
- `GET /api/transactions/all` - Tüm işlemler (Admin only)
- `PUT /api/transactions/{id}/cancel` - İşlem iptal et (Admin only)

### Authentication

API'ye istek gönderirken JWT token'ı header'a eklemeniz gerekir:

```
Authorization: Bearer <your-jwt-token>
```

---

## 📁 Proje Yapısı

```
IclalAkpinar20251211/
├── backend/
│   └── VarlikYonetim.API/
│       ├── Controllers/          # API Controller'ları
│       │   ├── AuthController.cs
│       │   ├── UsersController.cs
│       │   ├── AccountsController.cs
│       │   └── TransactionsController.cs
│       ├── Data/                 # Veritabanı context ve seeder
│       │   ├── ApplicationDbContext.cs
│       │   └── DbSeeder.cs
│       ├── DTOs/                 # Data Transfer Objects
│       │   ├── AuthDTOs.cs
│       │   ├── AccountDTOs.cs
│       │   └── TransactionDTOs.cs
│       ├── Models/               # Entity modelleri
│       │   ├── User.cs
│       │   ├── Account.cs
│       │   └── Transaction.cs
│       ├── Migrations/           # Entity Framework migrations
│       ├── Program.cs            # Uygulama başlangıç noktası
│       └── appsettings.json      # Yapılandırma dosyası
│
├── frontend/
│   ├── src/
│   │   ├── components/          # React component'leri
│   │   │   └── Layout/
│   │   ├── context/             # React Context (AuthContext)
│   │   ├── hooks/               # Custom React hooks
│   │   │   ├── useGet.ts
│   │   │   ├── usePost.ts
│   │   │   ├── usePut.ts
│   │   │   └── useDelete.ts
│   │   ├── models/              # TypeScript type tanımları
│   │   ├── pages/               # Sayfa component'leri
│   │   │   ├── Auth/
│   │   │   ├── Dashboard/
│   │   │   ├── Accounts/
│   │   │   ├── Transfer/
│   │   │   ├── Transactions/
│   │   │   ├── Profile/
│   │   │   └── Admin/
│   │   ├── services/            # API service'leri
│   │   │   ├── api.ts           # Axios instance
│   │   │   ├── authService.ts
│   │   │   ├── accountService.ts
│   │   │   └── transactionService.ts
│   │   ├── App.tsx              # Ana uygulama component'i
│   │   └── main.tsx             # Entry point
│   ├── ARCHITECTURE.md          # Frontend mimari dokümantasyonu
│   ├── PAGES_API_USAGE.md      # Sayfa API kullanım dokümantasyonu
│   └── package.json
│
└── README.md                    # Bu dosya
```

---

## 🎯 Özellikler Detay

### Kullanıcı Senaryoları

#### 1. Giriş
- Kullanıcı TCKN veya E-posta ve şifre ile giriş yapar
- JWT token alınır ve localStorage'a kaydedilir
- Token geçerliliği kontrol edilir

#### 2. Profil Yönetimi
- Kullanıcı profil bilgilerini görüntüler
- Ad, soyad, telefon gibi bilgileri güncelleyebilir

#### 3. Hesap Yönetimi
- Kullanıcı yeni hesap oluşturabilir
- Hesap türü seçebilir (Vadesiz, Vadeli, Birikim, Yatırım)
- Hesaplarını listeleyebilir ve detaylarını görüntüleyebilir
- Hesap durumunu aktif/pasif yapabilir

#### 4. Para Transferi
- Kullanıcı başka bir kullanıcıya para transferi yapabilir
- Hesap numarası ile alıcı hesabı bulabilir
- Para yatırma ve para çekme işlemleri yapabilir
- İşlem geçmişini görüntüleyebilir

#### 5. Admin Ekranı
- Admin tüm kullanıcıları görüntüleyebilir
- Tüm hesapları görüntüleyebilir
- Tüm işlemleri görüntüleyebilir
- Kullanıcı ve hesap durumlarını değiştirebilir
- İşlemleri iptal edebilir

---

## 🔒 Güvenlik

- **JWT Authentication:** Tüm API endpoint'leri JWT token ile korunur
- **Password Hashing:** Şifreler BCrypt ile hashlenir
- **CORS:** Sadece belirlenen origin'lerden istek kabul edilir
- **Input Validation:** Tüm girişler doğrulanır
- **SQL Injection Protection:** Entity Framework Core ile parametreli sorgular

---

## 🐛 Sorun Giderme

### Backend Sorunları

#### Migration Hatası
```bash
# Migration'ları sıfırlayın
dotnet ef database drop
dotnet ef migrations remove
dotnet ef migrations add InitialCreate
dotnet ef database update
```

#### Port Çakışması
`Properties/launchSettings.json` dosyasında port numarasını değiştirin.

#### PostgreSQL Bağlantı Hatası
- PostgreSQL servisinin çalıştığından emin olun
- Connection string'deki kullanıcı adı ve şifrenin doğru olduğunu kontrol edin
- Veritabanının oluşturulduğunu kontrol edin

### Frontend Sorunları

#### CORS Hatası
Backend'deki `Program.cs` dosyasında CORS ayarlarını kontrol edin. Frontend port'unun (`http://localhost:5173` veya `http://localhost:5174`) CORS policy'de olduğundan emin olun.

#### Port Çakışması
Vite otomatik olarak farklı bir port seçer. Eğer manuel port belirlemek isterseniz:

```bash
npm run dev -- --port 3000
```

#### Bağımlılık Hataları
```bash
# node_modules'ı silin ve yeniden yükleyin
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Notlar

- Backend varsayılan olarak `http://localhost:5161` portunda çalışır
- Frontend varsayılan olarak `http://localhost:5173` veya `http://localhost:5174` portunda çalışır
- JWT token süresi 60 dakikadır (appsettings.json'da ayarlanabilir)
- Development modunda seed data otomatik olarak oluşturulur
- Production build için `npm run build` komutunu kullanın

---

## 📄 Lisans

Bu proje bir case study projesidir.

---

## 👤 Geliştirici

**İclal Akpınar**

---

## 📞 İletişim

Sorularınız için issue açabilir veya iletişime geçebilirsiniz.

---

**Not:** Bu dokümantasyon projenin mevcut durumunu yansıtmaktadır. Güncellemeler için lütfen repository'yi kontrol edin.

