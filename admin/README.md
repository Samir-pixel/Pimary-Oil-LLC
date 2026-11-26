# PRIMARY OIL L.L.C. — Админ-панель и API каталога / заявок

Панель управления сайтом дистрибьютора моторных масел, фильтров и автохимии (Таджикистан, валюта — **сомони, TJS**).
Проект расположен в папке `admin/`, существующие файлы статического сайта в корне репозитория (`index.html`, `css/`, `js/`, `assets/`) не затрагиваются.

---

## Стек технологий
- **Next.js 15 (App Router) + TypeScript**
- **PostgreSQL 16 + Prisma ORM**
- **Auth.js v5 (`next-auth`)** — вход по логину и паролю
- **Tailwind CSS** — адаптивный интерфейс под компьютер и телефон (от `375 px`)
- **Sharp** — автоматическое сжатие и конвертация фотографий в `.webp` + создание миниатюр (локальное хранилище или S3-совместимое)
- **Telegram Bot API** — мгновенные уведомления о заявках + журнал доставки и автоповтор при сбое
- **Локализация (`src/i18n/ru.ts`, `src/i18n/tj.ts`)** — все строки интерфейса вынесены в словарь с готовой структурой под таджикский язык

---

## 1. Быстрый запуск с нуля

### Требования
- **Node.js 20+** и **npm**
- **Docker Desktop** (или внешний PostgreSQL)

### Шаги запуска

1. Перейдите в папку `admin`:
   ```bash
   cd admin
   ```

2. Создайте файл переменных окружения `.env` на основе шаблона:
   ```bash
   cp .env.example .env
   ```
   Сгенерируйте случайные секреты `AUTH_SECRET` и `ENCRYPTION_KEY` (по 32 байта в hex):
   ```bash
   node -e "console.log('AUTH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   node -e "console.log('ENCRYPTION_KEY=' + require('crypto').randomBytes(32).toString('hex'))"
   ```
   Подставьте полученные значения и пароль БД в `.env`.

3. Запустите изолированный контейнер PostgreSQL (по умолчанию проброшен на порт `5433`, чтобы не конфликтовать с локальным PostgreSQL на `5432`):
   ```bash
   docker compose up -d
   ```

4. Установите зависимости, примените миграции и заполните БД демонстрационными данными (12 товаров, бренды, вязкости, баннеры, акции, адреса и начальный администратор):
   ```bash
   npm install
   npm run db:migrate
   npm run db:seed
   ```

5. Запустите сервер разработки:
   ```bash
   npm run dev
   ```
   Откройте в браузере: [http://localhost:3000/admin](http://localhost:3000/admin)

### Запуск в production-режиме
```bash
npm run build
npm run start
```

---

## 2. Переменные окружения (`.env`)

| Переменная | Обязательна | Описание |
|---|---|---|
| `DATABASE_URL` | Да | Строка подключения PostgreSQL, например `postgresql://primary_oil:pwd@localhost:5433/primary_oil_db?schema=public` |
| `AUTH_SECRET` | Да | Секретный ключ сессий Auth.js (32 байта hex) |
| `AUTH_TRUST_HOST` | Да | `true` при работе за reverse-proxy или локально |
| `NEXTAUTH_URL` | Да | Базовый URL админ-панели (например `http://localhost:3000`) |
| `ENCRYPTION_KEY` | Да | Ключ шифрования чувствительных настроек в БД (`AES-256-GCM`, 64 hex-символа) |
| `INITIAL_ADMIN_LOGIN` | Нет | Логин начального администратора для `db:seed` (по умолчанию `admin`) |
| `INITIAL_ADMIN_PASSWORD` | Нет | Пароль начального администратора для `db:seed` |
| `STORAGE_DRIVER` | Нет | `local` (по умолчанию, сохраняет в `public/uploads` и раздаёт через `/api/media/...`) или `s3` |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE_URL` | Только при `STORAGE_DRIVER=s3` | Настройки S3-совместимого хранилища (Cloudflare R2, MinIO, AWS S3) |
| `TELEGRAM_BOT_TOKEN` | Нет | Резервный токен Telegram-бота (можно также безопасно задать прямо в админке) |
| `TELEGRAM_CHAT_IDS` | Нет | Список `chat_id` через запятую (можно задать прямо в админке) |
| `CORS_ALLOWED_ORIGIN` | Нет | Разрешённый домен витрины сайта для публичных API (`*` по умолчанию) |

---

## 3. Как создать администратора или сменить пароль

Создать нового администратора или обновить пароль существующего можно одной командой:

```bash
npm run admin:create -- <логин> <новый_пароль> "Имя владельца"
```

Пример:
```bash
npm run admin:create -- owner StrongPass2026! "Директор Primary Oil"
```

---

## 4. Как подключить Telegram-бота для получения заявок

1. Откройте в Telegram официального бота **[@BotFather](https://t.me/BotFather)** и отправьте команду `/newbot`.
2. Укажите имя и username бота — `@BotFather` выдаст секретный токен вида `123456789:AAH...`.
3. Сохраните токен в админке → **«Telegram-уведомления»**. Сервер сам начнёт слушать бота.
4. Каждый получатель открывает этого бота и нажимает **«Запустить»**. Бот присылает кнопки с позициями склада. Chat ID показывает команда `/id`, а чат появляется в админке в блоке «Написали боту».
5. Нажмите **«Добавить»** только у своих менеджеров и отправьте **«Тестовое сообщение»**.
6. Если в момент заявки клиента Telegram временно недоступен, заявка **гарантированно сохраняется в базе данных**, а фоновая служба автоматически повторяет отправку уведомления.

---

## 5. Публичные API для подключения витрины сайта

- **`GET /api/catalog`** — список опубликованных товаров в валюте `TJS` (поддерживает query-параметры `?category=oils`, `?brand=north-sea-lubricants`, `?viscosity=5W-30`, `?inStock=true`, `?q=Camry`). Для каждой фасовки возвращает актуальную цену `price` и зачёркнутую `oldPrice` (если действует скидка).
- **`GET /api/catalog/[slug]`** — подробная карточка одного товара по `slug`.
- **`GET /api/site-content`** — тексты страниц, телефоны, активные баннеры, акции и адреса складов/магазинов с часами работы.
- **`POST /api/leads`** — приём заявки с сайта (`{ name, phone, comment, items: [{ productId, variantId, quantity }] }`). Встроена валидация, honeypot-защита и ограничение частоты запросов по IP.

---

## 6. Деплой на сервер

На сервере нужны Docker и Docker Compose. Сайт, админка и API открываются с одного адреса: nginx отдаёт лендинг, а `/api`, `/admin` и `/login` отправляет в приложение.

1. Скопируйте `deploy/.env.example` в `deploy/.env`.
2. Подставьте пароль базы (только буквы и цифры), `AUTH_SECRET`, `ENCRYPTION_KEY`, пароль администратора и публичный адрес в `NEXTAUTH_URL` (например `https://primaryoil.example`).
3. Секреты сгенерируйте так:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Для `ENCRYPTION_KEY` нужна строка из 64 hex-символов, то есть 32 байта.
4. Запуск из корня репозитория:
   ```bash
   docker compose --env-file deploy/.env -f docker-compose.prod.yml up -d --build
   ```
5. Первый запуск заполняет каталог и создаёт администратора. Повторно команду не запускайте: она обновит демо-данные.
   ```bash
   docker compose --env-file deploy/.env -f docker-compose.prod.yml exec app npm run db:seed
   ```
6. Откройте сайт по `NEXTAUTH_URL`, админку — по тому же адресу с путём `/login`.

Файл `deploy/.env` и `admin/.env` в git не входят. Токен Telegram сохраняйте в админке после запуска, не в репозитории. HTTPS ставьте перед nginx (Caddy, Nginx на хосте или панель хостинга) и укажите в `NEXTAUTH_URL` адрес с `https://`.
