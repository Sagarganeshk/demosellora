# Sellora Marketplace

A centralized marketplace website inspired by small Instagram sellers, where sellers can register, list products, and manage orders while buyers can browse, purchase, and review products safely.

## 🚀 Features

### Authentication & Roles
- **Register/Login** with roles: Buyer, Seller, Admin
- **Secure session management** with JWT tokens
- **Role-based dashboard redirect**

### Seller Features
- Upload products with images, name, price, description
- Manage (edit/delete) products
- Track orders from buyers
- Products require admin approval before going live

### Buyer Features
- Browse products (shop with search functionality)
- Product detail page with images, description, reviews
- Add to cart & checkout
- Leave reviews on purchased products

### Admin Features
- Approve/reject sellers
- Approve/reject product listings
- View/manage orders & reviews
- Dashboard with statistics

### Order System
- Cart → Checkout → Order saved in DB
- Order statuses (Pending, Processing, Shipped, Completed, Cancelled)
- Linked order_items table for products in each order

### Reviews
- Buyers can post reviews on products they purchased
- Stored in DB, displayed on product detail page
- Rating system (1-5 stars)

## 🔧 Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (managed with pgAdmin4)
- **Authentication**: JWT tokens
- **File Storage**: Local uploads/ folder for product images

## 📂 Project Structure

```
sellora-marketplace/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   └── reviewController.js
│   ├── middlewares/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   └── reviewRoutes.js
│   ├── uploads/          # For product images
│   └── server.js
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── shop.html
│   ├── product.html
│   ├── cart.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── auth.js
│       ├── products.js
│       ├── cart.js
│       └── admin.js
│
├── database/
│   ├── setup.sql
│   ├── reset_users.sql
│   ├── reset_products.sql
│   ├── reset_orders.sql
│   └── reset_reviews.sql
│
├── env.example
├── package.json
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- pgAdmin4 (optional, for database management)

### 1. Database Setup

1. **Install PostgreSQL** and create a database:
   ```sql
   CREATE DATABASE sellora_marketplace;
   ```

2. **Run the setup script**:
   ```bash
   psql -U postgres -d sellora_marketplace -f database/setup.sql
   ```

3. **Verify tables were created**:
   ```sql
   \dt
   ```

### 2. Backend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   ```bash
   cp env.example .env
   ```

3. **Update .env file** with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=sellora_marketplace
   DB_USER=postgres
   DB_PASSWORD=your_password_here
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRES_IN=7d
   PORT=3000
   NODE_ENV=development
   UPLOAD_PATH=./backend/uploads
   MAX_FILE_SIZE=5242880
   ```

4. **Create uploads directory**:
   ```bash
   mkdir -p backend/uploads
   ```

5. **Start the backend server**:
   ```bash
   npm start
   # or for development with auto-restart:
   npm run dev
   ```

### 3. Frontend Setup

1. **Install a static file server** (if not already installed):
   ```bash
   npm install -g serve
   ```

2. **Start the frontend server**:
   ```bash
   serve frontend
   # or serve frontend -p 8080 (for different port)
   ```

### 4. Access the Application

- **Frontend**: http://localhost:3000 (or your serve port)
- **Backend API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/health

## 👤 Default Admin Account

- **Email**: admin@sellora.com
- **Password**: admin123
- **Role**: Admin

**⚠️ Important**: Change the default admin password in production!

## 🧪 Testing the Application

### 1. Register Test Users
- Register as a **Buyer** and **Seller**
- Login with different accounts to test role-based access

### 2. Test Seller Features
- Login as a seller
- Add products (they will be pending approval)
- Check the admin panel for pending products

### 3. Test Admin Features
- Login as admin
- Approve/reject sellers and products
- View dashboard statistics

### 4. Test Buyer Features
- Browse products in the shop
- Add items to cart
- Place orders
- Leave reviews on purchased products

## 🔄 Database Reset Scripts

If you need to reset specific data:

```bash
# Reset users (keeps admin)
psql -U postgres -d sellora_marketplace -f database/reset_users.sql

# Reset products
psql -U postgres -d sellora_marketplace -f database/reset_products.sql

# Reset orders
psql -U postgres -d sellora_marketplace -f database/reset_orders.sql

# Reset reviews
psql -U postgres -d sellora_marketplace -f database/reset_reviews.sql
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user

### Products
- `GET /api/products` - Get all approved products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (seller)
- `PUT /api/products/:id` - Update product (seller)
- `DELETE /api/products/:id` - Delete product (seller)
- `GET /api/products/seller/my-products` - Get seller's products
- `GET /api/products/admin/pending` - Get pending products (admin)
- `PUT /api/products/admin/:id/approve` - Approve/reject product (admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order by ID
- `GET /api/orders/my-orders` - Get buyer's orders
- `GET /api/orders/seller-orders` - Get seller's orders
- `GET /api/orders/admin/all` - Get all orders (admin)
- `PUT /api/orders/:id/status` - Update order status

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/product/:productId` - Get product reviews
- `GET /api/reviews/product/:productId/rating` - Get product rating
- `GET /api/reviews/my-reviews` - Get user's reviews
- `GET /api/reviews/admin/all` - Get all reviews (admin)
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**: Set proper production values in `.env`
2. **Database**: Use a managed PostgreSQL service
3. **File Storage**: Consider cloud storage (AWS S3, etc.) for images
4. **Security**: 
   - Use HTTPS
   - Set strong JWT secrets
   - Implement rate limiting
   - Add input validation
5. **Monitoring**: Add logging and error tracking

### Docker Deployment (Optional)

Create a `Dockerfile` for containerized deployment:

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Check PostgreSQL is running
   - Verify database credentials in `.env`
   - Ensure database exists

2. **File Upload Issues**:
   - Check `backend/uploads` directory exists
   - Verify file permissions
   - Check file size limits

3. **CORS Issues**:
   - Ensure frontend and backend are on correct ports
   - Check CORS configuration in `server.js`

4. **Authentication Issues**:
   - Verify JWT secret is set
   - Check token expiration
   - Clear localStorage and re-login

### Getting Help

If you encounter issues:
1. Check the console for error messages
2. Verify all setup steps were completed
3. Check database connection and data
4. Review the API endpoints and responses

## 🎯 Future Enhancements

- [ ] Payment integration (Stripe, PayPal)
- [ ] Email notifications
- [ ] Advanced search and filtering
- [ ] Product categories and tags
- [ ] Seller analytics dashboard
- [ ] Mobile responsive improvements
- [ ] Real-time chat between buyers and sellers
- [ ] Inventory management
- [ ] Shipping integration
- [ ] Multi-language support

