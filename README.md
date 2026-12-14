# PetShop

PetShop is an MVC-structured Node.js/Express storefront. MongoDB stores customer accounts, admin accounts, products, carts, and login sessions. Product images uploaded through the admin inventory form are saved in `uploads/`, served from `/uploads/`, and their URLs are stored with each MongoDB product. Catalog, inventory, cart, and matching detail-page images use those uploaded files.

## Project structure

- `server.js` — configures Express, mounts routes and static views, connects to MongoDB, seeds the admin account, and starts the server.
- `config/db.js` and `config/validateEnvironment.js` — database connection and required environment checks.
- `models/`, `controllers/`, and `routes/` — Mongoose models, request handlers, and API endpoint definitions.
- `middleware/` — authentication, validation, and product-image upload handling.
- `services/` and `utils/` — startup services and shared helpers.
- `views/` — storefront HTML pages and browser assets in `css/`, `js/`, and `images/`.
- `uploads/` — admin-uploaded product images served from `/uploads/`.
- `test/` — automated tests.

## Requirements

- Node.js 20.19 or newer
- A MongoDB Atlas cluster (or local MongoDB instance)

## Configure and run

1. In MongoDB Atlas, create a database user and allow the server's IP address in Network Access.
2. From the project folder, install dependencies and create your local environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

3. Edit `.env` and set:
   - `MONGODB_URI` to your Atlas connection string and replace `<db_password>` with your database user's password. URL-encode special characters in the password.
   - `SESSION_SECRET` to a random secret of at least 32 characters.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the first admin account. The password must be 8-128 characters and contain an uppercase letter and a number.
4. Start the server:

   ```powershell
   npm start
   ```

5. Open `http://localhost:3000`. Sign in to the admin panel using the configured admin email and password, then use **Pets & Products** to add items.

If the browser reports `Unexpected token 'F' ... "Forbidden." is not valid JSON`, the pages are being served by a static preview (such as VS Code Live Server) or another server instead of Express. Stop that preview, run `npm start` from this project directory, and open `http://localhost:3000`.

The first server start creates the admin account if it does not already exist. Customer passwords are hashed with bcrypt; login state uses an HTTP-only session cookie and MongoDB-backed session storage. Never commit `.env` or share your database password. Uploaded images are stored on local disk, so use persistent storage or move uploads to object storage before deploying to an ephemeral hosting platform.

## API overview

- `POST /api/auth/register` and `POST /api/auth/login` — create a customer account and sign in.
- `POST /api/auth/logout` and `GET /api/auth/me` — end/check the current session.
- `GET /api/products` — public catalog, with optional `q`, `category`, `max_price`, and `instock=true` filters.
- `GET /api/phone-countries` — supported countries and international calling codes for signup.
- `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:productId`, `DELETE /api/cart/items/:productId`, and `DELETE /api/cart` — signed-in user's persistent cart.
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` — admin-only product management; accepts multipart fields `name`, `category`, `description`, `price`, `quantity`, and up to five `images`.
- `GET /api/admin/users` — admin-only customer list.

Input validation is enforced by the API in addition to browser-side constraints. Uploaded images must be JPEG, PNG, WebP, or GIF, up to 5 MB each.

The storefront includes English and Arabic language switching. The selected language is saved in the browser, Arabic uses right-to-left layout, and customer signup offers all 245 supported international calling codes with country-aware phone validation. Phone numbers are stored in normalized international format.