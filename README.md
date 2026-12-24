# Kuis Sesi 11: Recipe Management API

Backend REST API untuk pengelolaan data resep menggunakan **NestJS**, **TypeScript**, **Mongoose**, dan **MongoDB** dengan arsitektur berlapis `Controller -> Service -> Repository -> Mongoose Model -> MongoDB`.

## Struktur Project

```text
kuis-sesi-11-recipe-api/
├── .env
├── .env.example
├── nest-cli.json
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── postman/
│   ├── Recipe-API-Kuis-Sesi-11.postman_collection.json
│   └── Recipe-API-Local.postman_environment.json
└── src/
    ├── main.ts
    ├── app.module.ts
    └── recipes/
        ├── dto/
        │   └── create-recipe.dto.ts
        ├── schemas/
        │   └── recipe.schema.ts
        ├── recipes.controller.ts
        ├── recipes.module.ts
        ├── recipes.repository.ts
        └── recipes.service.ts
```

## Konfigurasi & Menjalankan Aplikasi

1. Install dependency:
   ```bash
   npm install
   ```
2. Pastikan service **MongoDB** lokal berjalan pada `127.0.0.1:27017` dan file `.env` berisi:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/recipes_db
   ```
3. Build dan jalankan server:
   ```bash
   npm run build
   npm run start:dev
   ```
   API aktif di `http://localhost:3000`.

## Endpoint API

| Method | Path | Deskripsi | Status Sukses |
| --- | --- | --- | --- |
| `POST` | `/recipes` | Membuat resep baru | `201 Created` |
| `GET` | `/recipes` | Menampilkan seluruh resep | `200 OK` |

Validasi input yang gagal mengembalikan `400 Bad Request`. Kode resep duplikat (`code` unik) mengembalikan `409 Conflict`.

### Contoh Payload `POST /recipes`

```json
{
  "name": "Nasi Goreng",
  "code": "RCP-001",
  "duration": 20,
  "servings": 2,
  "category": "Masakan"
}
```

## Pengujian Postman & MongoDB Compass

1. Import `postman/Recipe-API-Kuis-Sesi-11.postman_collection.json` dan `postman/Recipe-API-Local.postman_environment.json` ke Postman.
2. Jalankan 6 skenario pengujian:
   - `POST /recipes` valid (`RCP-001`) -> `201 Created`
   - `GET /recipes` -> `200 OK` (array JSON)
   - `POST /recipes` dengan `servings: -5` -> `400 Bad Request`
   - `POST /recipes` dengan `code: "RCP-1"` -> `400 Bad Request`
   - `POST /recipes` tanpa field wajib -> `400 Bad Request`
   - `POST /recipes` dengan duplikat `RCP-001` -> `409 Conflict`
3. Buka **MongoDB Compass**, connect ke `mongodb://127.0.0.1:27017`, lalu cek database `recipes_db` -> collection `recipes`. Dokumen `RCP-001` akan tampil lengkap dengan `_id`, `isPublished: true`, `createdAt`, dan `updatedAt`.

## Jawaban Soal 7: Analisis Kode

### 1. Bagaimana Dependency Injection bekerja dari Controller hingga Repository?
NestJS memakai IoC Container untuk membaca metadata module (`imports`, `controllers`, `providers`), lalu menyelesaikan kebutuhan constructor secara rekursif sebelum request masuk:
1. `RecipesController` meminta `RecipesService` lewat constructor.
2. `RecipesService` meminta `RecipesRepository` lewat constructor.
3. `RecipesRepository` meminta `Model<Recipe>` lewat decorator `@InjectModel(Recipe.name)`.
4. `MongooseModule.forFeature([{ name: Recipe.name, schema: RecipeSchema }])` menyediakan token Model `Recipe` ke container `RecipesModule`.

Dengan cara ini, setiap class hanya mendeklarasikan dependency yang dibutuhkan tanpa membuat instance sendiri dengan `new`.

### 2. Apa akibat jika `RecipesRepository` tidak didaftarkan dalam `providers`?
NestJS akan gagal melakukan bootstrap aplikasi (gagal resolve dependency) dengan error bahwa Nest tidak dapat menemukan dependency `RecipesRepository` pada `RecipesService` (biasanya `UnknownDependenciesException`). Meskipun `RecipesRepository` sudah diberi `@Injectable()`, decorator itu hanya menandai class agar bisa dikelola DI; pendaftaran di array `providers` pada `RecipesModule` tetap wajib agar instance-nya tersedia di container module.

### 3. Mengapa query database sebaiknya tidak berada langsung di Controller?
Karena Controller seharusnya hanya menangani urusan HTTP (route, parameter, request body, response, dan status code). Jika query database langsung ditaruh di Controller:
- Tanggung jawab tercampur (melanggar separation of concerns), membuat kode sulit dirawat dan dibaca.
- Logic query tidak mudah dipakai ulang oleh Service atau endpoint lain.
- Unit testing jadi lebih sulit karena Controller langsung terikat dengan Mongoose Model / database.
