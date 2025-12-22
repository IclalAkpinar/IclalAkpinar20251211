# 📄 SAYFALARDA API KULLANIMI - DETAYLI ANALİZ

## 📋 GENEL BAKIŞ

Toplam **9 sayfa** var. Her birinde farklı API kullanım stratejileri uygulanmış.

---

## 1️⃣ LOGIN PAGE (`pages/Auth/LoginPage.tsx`)

### **Kullanılan:**
```typescript
const { login } = useAuth();  // ← AuthContext'ten
```

### **Neden Context?**
- ✅ **Global state güncelleme:** Login sonrası `user` ve `token` tüm uygulamada kullanılır
- ✅ **Token yönetimi:** Token localStorage'a kaydedilir, interceptor'lar için gerekli
- ✅ **Otomatik yönlendirme:** Login başarılı olunca `/dashboard`'a yönlendirilir
- ✅ **Hata yönetimi:** Hata mesajları AuthContext'te gösterilir

### **API Akışı:**
```
LoginPage → useAuth().login() 
    ↓
AuthContext → authService.login()
    ↓
api.ts → POST /api/auth/login
    ↓
Backend → JWT token döner
    ↓
AuthContext → localStorage'a kaydeder + state günceller
    ↓
Tüm uygulama → user ve token erişilebilir
```

### **Özet:**
- **Kullanılan:** `useAuth()` (Context)
- **Neden:** Global authentication state güncelleme
- **Hook kullanılmadı:** Çünkü sadece tek seferlik login işlemi, state yönetimi Context'te

---

## 2️⃣ REGISTER PAGE (`pages/Auth/RegisterPage.tsx`)

### **Kullanılan:**
```typescript
const { register } = useAuth();  // ← AuthContext'ten
```

### **Neden Context?**
- ✅ **Global state güncelleme:** Register sonrası otomatik login olur
- ✅ **Token yönetimi:** Token localStorage'a kaydedilir
- ✅ **Otomatik yönlendirme:** Register başarılı olunca `/dashboard`'a yönlendirilir
- ✅ **Hata yönetimi:** Hata mesajları AuthContext'te gösterilir

### **API Akışı:**
```
RegisterPage → useAuth().register() 
    ↓
AuthContext → authService.register()
    ↓
api.ts → POST /api/auth/register
    ↓
Backend → Yeni kullanıcı oluşturur + JWT token döner
    ↓
AuthContext → localStorage'a kaydeder + state günceller
    ↓
Tüm uygulama → user ve token erişilebilir
```

### **Özet:**
- **Kullanılan:** `useAuth()` (Context)
- **Neden:** Global authentication state güncelleme
- **Hook kullanılmadı:** Çünkü sadece tek seferlik register işlemi, state yönetimi Context'te

---

## 3️⃣ DASHBOARD PAGE (`pages/Dashboard/DashboardPage.tsx`)

### **Kullanılan:**
```typescript
// 1. Context (Kullanıcı bilgisi)
const { user } = useAuth();

// 2. Hook (Veri çekme)
const { data: accounts, loading: accountsLoading } = useGet(() => 
  accountService.getMyAccounts()
);

const { data: transactionsData, loading: transactionsLoading } = useGet(async () => {
  const filter: TransactionFilter = { page: 1, pageSize: 5 };
  return transactionService.getMyTransactions(filter);
});
```

### **Neden İkisi de?**
- ✅ **useAuth():** Kullanıcı adını göster (`Hoş geldiniz, {user?.firstName}!`)
- ✅ **useGet():** Hesapları ve işlemleri çek (loading state gerekiyor)

### **API Akışı:**
```
DashboardPage → useAuth() → user bilgisi (Context'ten)
DashboardPage → useGet() → accountService.getMyAccounts()
    ↓
useGet hook → accountService.getMyAccounts()
    ↓
api.ts → GET /api/accounts
    ↓
Backend → Account[] döner
    ↓
useGet hook → setData(accounts) + setLoading(false)
    ↓
DashboardPage → accounts gösterilir
```

### **Özet:**
- **Kullanılan:** `useAuth()` (Context) + `useGet()` (Hook)
- **Neden:** User bilgisi global, veri çekme sayfa-spesifik
- **State gerekiyor:** Loading spinner gösterilecek

---

## 4️⃣ ACCOUNTS PAGE (`pages/Accounts/AccountsPage.tsx`)

### **Kullanılan:**
```typescript
// 1. Hook (Veri çekme - state gerekiyor)
const { data: accounts, loading, error, refetch } = useGet(() => 
  accountService.getMyAccounts()
);

// 2. Hook (Hesap oluşturma - state gerekiyor)
const { execute: createAccount, loading: creating } = usePost((data) => 
  accountService.createAccount(data)
);

// 3. Doğrudan Service (Toggle işlemi - state gerekmez)
const handleToggleStatus = async (accountId: number) => {
  await accountService.toggleAccountStatus(accountId);
  refetch();  // Listeyi yenile
};
```

### **Neden Farklı Kullanımlar?**
- ✅ **useGet():** Loading spinner gösterecek (`if (loading) return <Spin />`)
- ✅ **usePost():** Form gönderme sırasında loading state gerekiyor (`loading={creating}`)
- ✅ **Doğrudan service:** Toggle işlemi tek seferlik, sadece başarı/hata mesajı yeterli

### **API Akışı:**
```
AccountsPage → useGet() → accountService.getMyAccounts()
    ↓
useGet hook → accounts listesi çekilir
    ↓
AccountsPage → accounts.map() ile gösterilir

AccountsPage → usePost() → accountService.createAccount(data)
    ↓
usePost hook → createAccount() çağrılır
    ↓
api.ts → POST /api/accounts
    ↓
Backend → Yeni hesap oluşturur
    ↓
usePost hook → setData(result) + setLoading(false)
    ↓
AccountsPage → refetch() ile liste yenilenir

AccountsPage → accountService.toggleAccountStatus(id)
    ↓
api.ts → PUT /api/accounts/{id}/status
    ↓
Backend → Hesap durumu değişir
    ↓
AccountsPage → refetch() ile liste yenilenir
```

### **Özet:**
- **Kullanılan:** `useGet()` + `usePost()` (Hook) + `accountService.toggleAccountStatus()` (Doğrudan)
- **Neden:** 
  - Hook: Loading/error state gerekiyor
  - Doğrudan service: Tek seferlik toggle, state gerekmez

---

## 5️⃣ ACCOUNT DETAIL PAGE (`pages/Accounts/AccountDetailPage.tsx`)

### **Kullanılan:**
```typescript
// Hook (Veri çekme - state gerekiyor)
const { data: account, loading, error, refetch } = useGet(async () => {
  if (!id) throw new Error('Account ID required');
  return accountService.getAccountDetail(parseInt(id));
}, { autoFetch: !!id, deps: [id] });
```

### **Neden Hook?**
- ✅ **Loading state:** Sayfa açıldığında loading spinner gösterilecek
- ✅ **Error state:** Hata durumunda error mesajı gösterilecek
- ✅ **Refetch:** Yenile butonu ile veriyi tekrar çekebilme

### **API Akışı:**
```
AccountDetailPage → useGet() → accountService.getAccountDetail(id)
    ↓
useGet hook → Hesap detayı çekilir
    ↓
api.ts → GET /api/accounts/{id}
    ↓
Backend → AccountDetail (hesap + son işlemler) döner
    ↓
useGet hook → setData(account) + setLoading(false)
    ↓
AccountDetailPage → account bilgileri gösterilir
```

### **Özet:**
- **Kullanılan:** `useGet()` (Hook)
- **Neden:** Loading/error state gerekiyor
- **Özel:** `deps: [id]` ile URL parametresi değiştiğinde otomatik yeniden çeker

---

## 6️⃣ TRANSFER PAGE (`pages/Transfer/TransferPage.tsx`)

### **Kullanılan:**
```typescript
// 1. Hook (Hesapları çekme - state gerekiyor)
const { data: accountsData, loading } = useGet(() => 
  accountService.getMyAccounts()
);

// 2. Hook (Transfer işlemi - state gerekiyor)
const { execute: doTransfer, loading: transferring } = usePost((data) => 
  transactionService.transfer(data)
);

// 3. Hook (Para yatırma - state gerekiyor)
const { execute: doDeposit, loading: depositing } = usePost((data) => 
  transactionService.deposit(data)
);

// 4. Hook (Para çekme - state gerekiyor)
const { execute: doWithdraw, loading: withdrawing } = usePost((data) => 
  transactionService.withdraw(data)
);

// 5. Doğrudan Service (Hesap arama - state gerekmez)
const searchTargetAccount = async (accountNumber: string) => {
  const account = await accountService.searchByAccountNumber(accountNumber);
  setTargetAccount(account);  // Local state
};
```

### **Neden Farklı Kullanımlar?**
- ✅ **useGet():** Hesapları çekerken loading spinner gösterilecek
- ✅ **usePost():** Form gönderme sırasında loading state gerekiyor (`loading={submitting}`)
- ✅ **Doğrudan service:** Hesap arama tek seferlik, local state yeterli

### **API Akışı:**
```
TransferPage → useGet() → accountService.getMyAccounts()
    ↓
Hesaplar dropdown'a doldurulur

TransferPage → usePost() → transactionService.transfer(data)
    ↓
usePost hook → transfer() çağrılır
    ↓
api.ts → POST /api/transactions/transfer
    ↓
Backend → Transfer işlemi yapılır
    ↓
usePost hook → setData(transaction) + setLoading(false)
    ↓
TransferPage → Başarı mesajı gösterilir

TransferPage → accountService.searchByAccountNumber(number)
    ↓
api.ts → GET /api/accounts/search/{number}
    ↓
Backend → Hesap bulunursa döner
    ↓
TransferPage → setTargetAccount(account) (local state)
```

### **Özet:**
- **Kullanılan:** `useGet()` + `usePost()` (Hook) + `accountService.searchByAccountNumber()` (Doğrudan)
- **Neden:** 
  - Hook: Loading/error state gerekiyor
  - Doğrudan service: Tek seferlik arama, local state yeterli

---

## 7️⃣ TRANSACTIONS PAGE (`pages/Transactions/TransactionsPage.tsx`)

### **Kullanılan:**
```typescript
// 1. Hook (Hesapları çekme - state gerekiyor)
const { data: accounts } = useGet(() => accountService.getMyAccounts());

// 2. Doğrudan Service (İşlemleri çekme - manuel state yönetimi)
const loadTransactions = useCallback(async (page: number) => {
  setLoading(true);
  try {
    const data = await transactionService.getMyTransactions(filter);
    setTransactions(data);
  } finally {
    setLoading(false);
  }
}, [filters]);
```

### **Neden Farklı Kullanımlar?**
- ✅ **useGet():** Hesapları çekerken basit, hook yeterli
- ✅ **Doğrudan service:** İşlemler için **filtreleme** ve **pagination** var, manuel state yönetimi gerekiyor

### **API Akışı:**
```
TransactionsPage → useGet() → accountService.getMyAccounts()
    ↓
Hesaplar filtre dropdown'una doldurulur

TransactionsPage → loadTransactions() → transactionService.getMyTransactions(filter)
    ↓
api.ts → GET /api/transactions?page=1&pageSize=10&accountId=...
    ↓
Backend → PaginatedResponse<Transaction> döner
    ↓
TransactionsPage → setTransactions(data) + setLoading(false)
    ↓
TransactionsPage → transactions.items gösterilir
```

### **Özet:**
- **Kullanılan:** `useGet()` (Hook) + `transactionService.getMyTransactions()` (Doğrudan)
- **Neden:** 
  - Hook: Basit veri çekme
  - Doğrudan service: Filtreleme ve pagination için manuel state yönetimi gerekiyor

---

## 8️⃣ PROFILE PAGE (`pages/Profile/ProfilePage.tsx`)

### **Kullanılan:**
```typescript
// 1. Context (Kullanıcı bilgisi)
const { user, updateUser } = useAuth();

// 2. Hook (Profil güncelleme - state gerekiyor)
const { execute: updateProfile, loading } = usePut((data) => 
  authService.updateProfile(data)
);
```

### **Neden İkisi de?**
- ✅ **useAuth():** Kullanıcı bilgilerini göster (Context'ten)
- ✅ **usePut():** Profil güncelleme sırasında loading state gerekiyor

### **API Akışı:**
```
ProfilePage → useAuth() → user bilgisi (Context'ten)
    ↓
ProfilePage → usePut() → authService.updateProfile(data)
    ↓
usePut hook → updateProfile() çağrılır
    ↓
api.ts → PUT /api/users/profile
    ↓
Backend → Profil güncellenir
    ↓
usePut hook → setData(updatedUser) + setLoading(false)
    ↓
ProfilePage → updateUser(updatedUser) → Context güncellenir
    ↓
Tüm uygulama → user bilgisi güncellenir
```

### **Özet:**
- **Kullanılan:** `useAuth()` (Context) + `usePut()` (Hook)
- **Neden:** User bilgisi global, güncelleme sayfa-spesifik

---

## 9️⃣ ADMIN PAGE (`pages/Admin/AdminPage.tsx`)

### **Kullanılan:**
```typescript
// 1. Hook (Kullanıcıları çekme - state gerekiyor)
const { data: users, loading: usersLoading, refetch: refetchUsers } = useGet(() => 
  authService.getAllUsers()
);

// 2. Hook (Hesapları çekme - state gerekiyor)
const { data: accounts, loading: accountsLoading, refetch: refetchAccounts } = useGet(() => 
  accountService.getAllAccounts()
);

// 3. Doğrudan Service (İşlemleri çekme - manuel state yönetimi)
const loadTransactions = useCallback(async (page: number) => {
  setTransactionsLoading(true);
  try {
    const data = await transactionService.getAllTransactions(filter);
    setTransactions(data);
  } finally {
    setTransactionsLoading(false);
  }
}, []);

// 4. Doğrudan Service (Toggle işlemleri - state gerekmez)
const handleToggleUserStatus = async (userId: number) => {
  await authService.toggleUserStatus(userId);
  refetchUsers();
};

const handleToggleAccountStatus = async (accountId: number) => {
  await accountService.toggleAccountStatus(accountId);
  refetchAccounts();
};

const handleCancelTransaction = async (transactionId: number) => {
  await transactionService.cancelTransaction(transactionId);
  loadTransactions(transactions.page);
};
```

### **Neden Farklı Kullanımlar?**
- ✅ **useGet():** Kullanıcılar ve hesaplar için loading state gerekiyor
- ✅ **Doğrudan service (loadTransactions):** Pagination için manuel state yönetimi
- ✅ **Doğrudan service (toggle/cancel):** Tek seferlik işlemler, sadece başarı/hata mesajı yeterli

### **API Akışı:**
```
AdminPage → useGet() → authService.getAllUsers()
    ↓
Kullanıcılar tablosuna doldurulur

AdminPage → useGet() → accountService.getAllAccounts()
    ↓
Hesaplar tablosuna doldurulur

AdminPage → loadTransactions() → transactionService.getAllTransactions(filter)
    ↓
İşlemler tablosuna doldurulur

AdminPage → authService.toggleUserStatus(userId)
    ↓
Kullanıcı durumu değişir
    ↓
refetchUsers() → Liste yenilenir
```

### **Özet:**
- **Kullanılan:** `useGet()` (Hook) + Doğrudan service (Toggle/Pagination)
- **Neden:** 
  - Hook: Loading state gerekiyor
  - Doğrudan service: Tek seferlik işlemler veya manuel state yönetimi gereken durumlar

---

## 📊 ÖZET TABLO

| Sayfa | Context | Hook | Doğrudan Service | Neden |
|-------|---------|------|------------------|-------|
| **LoginPage** | ✅ `useAuth()` | ❌ | ❌ | Global auth state güncelleme |
| **RegisterPage** | ✅ `useAuth()` | ❌ | ❌ | Global auth state güncelleme |
| **DashboardPage** | ✅ `useAuth()` | ✅ `useGet()` | ❌ | User bilgisi + veri çekme |
| **AccountsPage** | ❌ | ✅ `useGet()`, `usePost()` | ✅ `toggleAccountStatus()` | Loading state + tek seferlik toggle |
| **AccountDetailPage** | ❌ | ✅ `useGet()` | ❌ | Loading/error state gerekiyor |
| **TransferPage** | ❌ | ✅ `useGet()`, `usePost()` | ✅ `searchByAccountNumber()` | Loading state + tek seferlik arama |
| **TransactionsPage** | ❌ | ✅ `useGet()` | ✅ `getMyTransactions()` | Basit çekme + filtreleme/pagination |
| **ProfilePage** | ✅ `useAuth()` | ✅ `usePut()` | ❌ | User bilgisi + güncelleme |
| **AdminPage** | ❌ | ✅ `useGet()` | ✅ `toggle/cancel/loadTransactions()` | Loading state + tek seferlik işlemler |

---

## 🎯 KARAR VERME KURALLARI

### **Context Kullan:**
- ✅ Global authentication state (user, token)
- ✅ Tüm uygulamada erişilebilir olması gereken veri

### **Hook Kullan:**
- ✅ Loading spinner göstereceksen
- ✅ Error mesajını state'ten alacaksan
- ✅ Veriyi yeniden çekmen gerekecekse (refetch)

### **Doğrudan Service Kullan:**
- ✅ Tek seferlik işlem (toggle, cancel, search)
- ✅ Sadece başarı/hata mesajı yeterli
- ✅ Manuel state yönetimi gereken durumlar (pagination, filtreleme)

---

**Bu standartları takip et, her sayfa tutarlı ve bakımı kolay olur!** 🎯

