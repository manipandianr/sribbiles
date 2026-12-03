# SCRIBBILES — From the Hands of Nature

Complete full-stack e-commerce web application for **SCRIBBILES**, a handmade droplet resin jewellery brand based in **Tamil Nadu, India**, delivering across **India** in **5–7 business days** (₹ INR).

## Technology Stack

- **Frontend:** React.js (Vite), Tailwind CSS (Light luxury ivory/sage/gold theme), React Router, Axios, Framer Motion, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, Cloudinary (optional with automatic local `/uploads` fallback), Razorpay

## Folder Structure

- `backend/` — Express REST API, Mongoose models, JWT/RBAC middleware, image upload handler, Razorpay integration, database seeder, and sample reference images in `backend/uploads/samples/`
- `frontend/` — React storefront + protected `/admin` management studio

## Environment Configuration

1. Copy `backend/.env.example` to `backend/.env` and update values as needed:
   - `MONGODB_URI`: Your MongoDB connection string (defaults to `mongodb://127.0.0.1:27017/scribbiles`)
   - `JWT_SECRET`: Long random secret key
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Initial admin credentials created during seeding
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Optional Razorpay credentials (kept strictly on backend)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Optional Cloudinary credentials (uploads automatically store locally under `backend/uploads/products/` if omitted)
2. Copy `frontend/.env.example` to `frontend/.env`.

## Installation & Running

### 1. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start MongoDB & Seed Initial Data

Ensure MongoDB is running, then run (or just start the backend server—it automatically seeds on an empty database):

```bash
cd backend
npm run seed
```

### 3. Start Backend Server

```bash
cd backend
npm run dev
```

The API runs on `http://localhost:5000`.

### 4. Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The storefront runs on `http://localhost:5173`.

## Admin Portal Access

Navigate to `/admin/login` and sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `backend/.env`. From the Admin Studio you can add unlimited products, upload multiple product photos, edit prices and stock, manage categories, coupons, orders, delivery & payment settings, banners, contact info, social links, policies, and FAQs without touching code.
