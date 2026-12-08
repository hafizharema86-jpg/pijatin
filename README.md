# Pijat.In Web & Backend API

Aplikasi Web & Backend API untuk platform layanan pijat & relaksasi profesional **Pijat.In**, dibangun menggunakan:
- **Next.js 16 (App Router)**
- **Tailwind CSS v4**
- **TypeScript**
- **Prisma ORM**
- **MySQL Database**
- **Next.js Route Handlers (API Endpoints)**

## 📁 Struktur Direktori
```
pijat-in/
├── prisma/
│   ├── schema.prisma       # Skema Database MySQL (User, Service, Order, OrderItem, Address, Notification)
│   └── seed.ts             # Seeder data awal layanan & akun default
├── src/
│   ├── app/
│   │   ├── api/            # REST API Endpoints untuk Web & Mobile
│   │   │   ├── auth/       # Login & Register API
│   │   │   ├── services/   # Katalog Layanan API
│   │   │   └── orders/     # Manajemen & Checkout Pesanan API
│   │   ├── (halaman web: /, /layanan, /keranjang, /riwayat, /akun, /alamat, /login, dll.)
│   ├── components/         # Komponen reusable (BottomNav, StatusBar, dll.)
│   ├── context/            # AuthContext & CartContext
│   └── lib/                # Prisma client singleton, firebase, regionData
├── .env.example            # Konfigurasi environment (DATABASE_URL)
└── package.json
```

## 🚀 Menjalankan Project

### 1. Masuk ke direktori
```bash
cd pijat-in
```

### 2. Konfigurasi Database MySQL
Salin `.env.example` ke `.env`:
```bash
cp .env.example .env
```
Sesuaikan `DATABASE_URL` dengan kredensial MySQL lokal Anda:
```env
DATABASE_URL="mysql://root:password@localhost:3306/pijatin_db"
```

### 3. Generate & Migrate Prisma (MySQL)
```bash
# Push schema ke database MySQL
npm run db:push

# Generate Prisma Client
npm run db:generate

# (Opsional) Jalankan seeder
npm run db:seed
```

### 4. Jalankan Development Server
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.
Endpoint API tersedia di [http://localhost:3000/api](http://localhost:3000/api).
