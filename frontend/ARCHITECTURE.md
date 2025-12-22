# 🏗️ Frontend Mimari Kılavuzu

## 📋 KATMANLAR (Sırayla)

```
1. api.ts          → Axios instance (BOZMA!)
2. services/       → API endpoint tanımları
3. hooks/          → State yönetimi (useGet, usePost, usePut)
4. pages/          → UI render
```

---

## ✅ STANDART KULLANIM

### **1. Service Oluştur (API endpoint tanımları)**

```typescript
// services/accountService.ts
import { api } from './api';
import { Account, CreateAccountRequest } from '../models';

export const accountService = {
  // GET isteği
  getMyAccounts: async (): Promise<Account[]> => {
    const response = await api.get<Account[]>('/accounts');
    return response.data;
  },

  // POST isteği
  createAccount: async (data: CreateAccountRequest): Promise<Account> => {
    const response = await api.post<Account>('/accounts', data);
    return response.data;
  },

  // PUT isteği
  toggleAccountStatus: async (accountId: number): Promise<Account> => {
    const response = await api.put<Account>(`/accounts/${accountId}/status`);
    return response.data;
  },
};
```

**Kural:** Service sadece API çağrıları yapar, başka bir şey yapmaz!

---

### **2. Hook Kullan (Sayfada)**

```typescript
// pages/AccountsPage.tsx
import { useGet, usePost } from '../../hooks';
import { accountService } from '../../services';

export const AccountsPage = () => {
  // ✅ DOĞRU: Service fonksiyonunu hook'a geç
  const { data: accounts, loading, error, refetch } = useGet(() => 
    accountService.getMyAccounts()
  );

  const { execute: createAccount, loading: creating } = usePost((data) => 
    accountService.createAccount(data)
  );

  // ❌ YANLIŞ: URL string geçme
  // const { data } = useGet('/accounts');
};
```

---

## 📖 HOOK KULLANIM ÖRNEKLERİ

### **useGet - Veri Çekme**

```typescript
// Service fonksiyonu ile (ÖNERİLEN)
const { data, loading, error, refetch } = useGet(() => 
  accountService.getMyAccounts()
);

// URL string ile (Basit durumlar için)
const { data } = useGet('/accounts');
```

### **usePost - Veri Gönderme**

```typescript
// Service fonksiyonu ile (ÖNERİLEN)
const { execute, loading } = usePost((data) => 
  accountService.createAccount(data)
);

// Kullanım
await execute({ accountName: 'Maaş', accountType: 0 });
```

### **usePut - Güncelleme**

```typescript
// Service fonksiyonu ile (ÖNERİLEN)
const { execute, loading } = usePut((data) => 
  authService.updateProfile(data)
);

// Kullanım
await execute({ firstName: 'Ahmet' });
```

---

## 🆕 YENİ ÖZELLİK EKLEME ADIMLARI

### **Örnek: "Bildirimler" özelliği ekle**

#### **Adım 1: Model tanımla**
```typescript
// models/index.ts
export interface Notification {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
}
```

#### **Adım 2: Service oluştur**
```typescript
// services/notificationService.ts
import { api } from './api';
import { Notification } from '../models';

export const notificationService = {
  getNotifications: async (): Promise<Notification[]> => {
    const response = await api.get<Notification[]>('/notifications');
    return response.data;
  },

  markAsRead: async (id: number): Promise<Notification> => {
    const response = await api.put<Notification>(`/notifications/${id}/read`);
    return response.data;
  },
};
```

#### **Adım 3: Service'i export et**
```typescript
// services/index.ts
export { notificationService } from './notificationService';
```

#### **Adım 4: Sayfada kullan**
```typescript
// pages/NotificationsPage.tsx
import { useGet, usePut } from '../../hooks';
import { notificationService } from '../../services';

export const NotificationsPage = () => {
  const { data: notifications, loading, refetch } = useGet(() => 
    notificationService.getNotifications()
  );

  const { execute: markAsRead } = usePut((id: number) => 
    notificationService.markAsRead(id)
  );

  return (
    <div>
      {notifications?.map(n => (
        <div key={n.id} onClick={() => markAsRead(n.id)}>
          {n.title}
        </div>
      ))}
    </div>
  );
};
```

**Toplam: 3 dosya değişikliği!** ✅

---

## 🔐 AUTHENTICATION (AuthContext)

### **Login ve Register Sayfaları**

Login ve Register sayfalarında **AuthContext** kullanılır:

```typescript
// pages/Auth/LoginPage.tsx
import { useAuth } from '../../context/AuthContext';

const { login } = useAuth();

const onFinish = async (values) => {
  await login(values);  // AuthContext'teki login fonksiyonu
  navigate('/dashboard');
};
```

**Neden Context?**
- Login/Register sonrası **global state** güncellenir (user, token)
- Tüm uygulama bu state'i kullanır
- Token localStorage'a kaydedilir
- Uygulama açıldığında token geçerliliği kontrol edilir

### **Diğer Sayfalarda**

Diğer sayfalarda **iki şey** kullanılır:

1. **useAuth()** → Kullanıcı bilgisi için
   ```typescript
   const { user, isAdmin } = useAuth();  // Sadece okuma
   ```

2. **useGet, usePost, usePut** → Veri çekme/gönderme için
   ```typescript
   const { data } = useGet(() => accountService.getMyAccounts());
   ```

**Neden?**
- `useAuth()` → Global authentication state (user, token, isAdmin)
- `useGet/usePost` → Sayfa-spesifik veri yönetimi (accounts, transactions)

---

## ⚖️ HOOK vs DOĞRUDAN SERVICE KULLANIMI

### **Ne Zaman Hook Kullan?**

**Kural:** State gerekiyorsa (loading, error, data) → **Hook kullan**

```typescript
// ✅ DOĞRU: State gerekiyor
const { data: accounts, loading, error, refetch } = useGet(() => 
  accountService.getMyAccounts()
);

const { execute: createAccount, loading: creating } = usePost((data) => 
  accountService.createAccount(data)
);
```

**Kullanım Senaryoları:**
- ✅ Veri listesi gösterme (loading spinner gerekir)
- ✅ Form gönderme (loading state gerekir)
- ✅ Hata mesajı gösterme (error state gerekir)
- ✅ Veriyi yeniden çekme (refetch gerekir)

### **Ne Zaman Doğrudan Service Kullan?**

**Kural:** Tek seferlik işlem, state gerekmez → **Doğrudan service**

```typescript
// ✅ DOĞRU: Tek seferlik işlem, state gerekmez
const handleToggleStatus = async (accountId: number) => {
  try {
    await accountService.toggleAccountStatus(accountId);
    message.success('Başarılı');
    refetch();  // Listeyi yenile
  } catch {
    message.error('Hata');
  }
};
```

**Kullanım Senaryoları:**
- ✅ Toggle işlemleri (aç/kapa)
- ✅ Silme işlemleri (onay sonrası)
- ✅ Tek seferlik güncelleme (başarı/hata mesajı yeterli)
- ✅ State yönetimi gerektirmeyen işlemler

### **Karar Verme Kılavuzu**

| Soru | Cevap | Kullan |
|------|-------|--------|
| Loading spinner gösterecek misin? | Evet | Hook |
| Hata mesajını state'ten alacak mısın? | Evet | Hook |
| Veriyi yeniden çekmen gerekecek mi? | Evet | Hook |
| Sadece başarı/hata mesajı yeterli mi? | Evet | Doğrudan service |
| Tek tıklamada biten işlem mi? | Evet | Doğrudan service |

---

## ❓ SIK SORULAN SORULAR

### **Q: useAccounts, useTransactions gibi domain hooklar gereksiz mi?**

**A:** Evet! Artık gereksiz. `useGet(() => accountService.getMyAccounts())` yeterli.

### **Q: Neden service fonksiyonunu hook'a geçiyoruz?**

**A:** 
- URL'ler tek yerde (services)
- Değişiklik kolay (sadece service'i güncelle)
- Type-safe (TypeScript otomatik tip kontrolü)

### **Q: api.ts'i değiştirebilir miyim?**

**A:** Hayır! `api.ts` Axios instance ve interceptor'ları içerir. Sadece services kullan.

### **Q: Sayfada doğrudan api.get() kullanabilir miyim?**

**A:** Hayır! Her zaman service → hook → page sırasını takip et.

### **Q: Login/Register'da neden Context kullanıyoruz, diğer sayfalarda neden hook?**

**A:** 
- **Login/Register:** Global authentication state günceller (user, token) → Context
- **Diğer sayfalar:** Sayfa-spesifik veri yönetimi (accounts, transactions) → Hook

### **Q: Ne zaman hook, ne zaman doğrudan service?**

**A:** 
- **Hook:** State gerekiyorsa (loading, error, data)
- **Doğrudan service:** Tek seferlik işlem, state gerekmez

---

## 📊 MİMARİ ÖZET

```
┌─────────────────────────────────────────┐
│  PAGE (Sayfa)                            │
│  useGet(() => service.getX())            │
└──────────────────┬────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│  HOOK (useGet, usePost, usePut)          │
│  State yönetimi (loading, error, data)  │
└──────────────────┬────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│  SERVICE (accountService, authService)   │
│  API endpoint tanımları                 │
└──────────────────┬────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│  API (api.ts)                            │
│  Axios instance (BOZMA!)                 │
└─────────────────────────────────────────┘
```

---

## ✅ KURALLAR

1. ✅ **Service oluştur** → API endpoint tanımları
2. ✅ **Hook kullan** → `useGet(() => service.getX())`
3. ✅ **Sayfada sadece hook kullan**
4. ❌ **Sayfada api.get() kullanma**
5. ❌ **Sayfada URL string geçme** (service kullan)
6. ❌ **api.ts'i değiştirme**

---

**Bu standartı takip et, her şey merkezi ve kontrol edilebilir olur!** 🎯

