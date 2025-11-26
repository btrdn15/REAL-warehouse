# Агуулах Систем (Inventory Management System)

## Тойм
Монгол хэл дээрх агуулах удирдлагын вэб систем. Хэрэглэгчид нэвтэрэх/бүртгүүлэх боломжтой, бараа бүртгэж, борлуулалт хийх, агуулахын үлдэгдлийг хянах боломжтой.

## Технологи
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL (Neon)
- **Authentication**: bcrypt, express-session

## Үндсэн функцүүд
1. **Нэвтрэх/Бүртгүүлэх систем**: Хэрэглэгч нэвтрэх/бүртгүүлэх/гарах
2. **Борлуулалтын хуудас**: Барааны жагсаалт, хайлт, үнэ/тоо ширхэг оруулж нийт үнэ тооцоолох
3. **Агуулах**: Шинэ бараа нэмэх, засах, үлдэгдлийг харах
4. **Борлуулалт дуусгах**: Бараа зарж агуулахын үлдэгдлээс хасах

## Өгөгдлийн сан
### Tables
- **users**: Хэрэглэгчид (id, username, password)
- **products**: Барааны мэдээлэл (id, name, initialQuantity, currentQuantity, createdAt)
- **sales**: Борлуулалтын түүх (id, productId, productName, quantity, price, total, createdAt)

## Эхлэх заавар

### Хөгжүүлэлтийн орчин
```bash
npm run dev
```

### Өгөгдлийн сан шинэчлэх
```bash
npm run db:push
```

## API Endpoints
### Authentication
- POST `/api/auth/signup` - Бүртгүүлэх
- POST `/api/auth/login` - Нэвтрэх
- POST `/api/auth/logout` - Гарах
- GET `/api/auth/me` - Одоогийн хэрэглэгч

### Products
- GET `/api/products` - Бүх бараа татах
- GET `/api/products/:id` - Нэг бараа татах
- POST `/api/products` - Шинэ бараа нэмэх
- PATCH `/api/products/:id` - Бараа шинэчлэх

### Sales
- POST `/api/sales/complete` - Борлуулалт дуусгах

## Хэрэглэгчийн гарын авлага
1. Шинэ хэрэглэгч гэж бүртгүүлэх эсвэл нэвтрэх
2. "Агуулах" хуудсанд шинэ бараа нэмэх
3. "Борлуулалт" хуудсанд барааны үнэ, тоо ширхэг оруулах
4. "Дуусгах" товч дарж борлуулалт дуусгах
5. Агуулахын үлдэгдэл автоматаар хасагдана

## Дизайны зарчим
- Монгол хэл бүрэн дэмжсэн (Noto Sans Mongolian)
- Энгийн, ойлгомжтой интерфейс
- Хариуцлагатай дизайн (responsive)
- Material Design зарчмуудыг дагасан
