## 1. 架构设计

```mermaid
graph TD
    subgraph 前端层
        A["React + TypeScript"]
        B["React Router 路由"]
        C["Zustand 状态管理"]
        D["TailwindCSS 样式"]
        E["Lucide Icons 图标"]
    end
    
    subgraph 后端层
        F["Express.js 服务"]
        G["API 接口层"]
        H["业务逻辑层"]
        I["数据访问层"]
    end
    
    subgraph 数据层
        J["SQLite 数据库"]
        K["Mock 数据初始化"]
    end
    
    subgraph 外部服务
        L["图片上传模拟"]
        M["地理位置模拟"]
    end
    
    A --> F
    F --> J
    F --> L
    F --> M
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **状态管理**：Zustand
- **路由**：react-router-dom@6
- **样式**：TailwindCSS@3
- **图标**：lucide-react
- **后端**：Express@4 + TypeScript
- **数据库**：SQLite (better-sqlite3)
- **初始化工具**：vite-init
- **项目模板**：react-express-ts

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|---------|---------|------|
| / | 首页 | 工具搜索、分类导航、推荐列表 |
| /tool/:id | 工具详情页 | 工具信息、评价、预约操作 |
| /publish | 发布工具页 | 发布新工具表单 |
| /profile | 个人中心 | 用户信息、我的发布、我的租借 |
| /orders | 我的订单 | 订单列表 |
| /order/:id | 订单详情页 | 订单状态、借还操作 |
| /login | 登录页 | 用户登录 |
| /register | 注册页 | 用户注册 |
| /admin | 后台管理首页 | 数据概览、统计图表 |
| /admin/tools | 后台工具管理 | 工具列表、审核 |
| /admin/users | 后台用户管理 | 用户列表、信用管理 |
| /admin/analytics | 后台数据分析 | 品类分析、供需推荐 |

## 4. API 接口定义

### 4.1 用户相关

```typescript
// 用户信息
interface User {
  id: number;
  username: string;
  phone: string;
  avatar: string;
  creditScore: number;
  publishCount: number;
  rentCount: number;
  createdAt: string;
}

// 登录
POST /api/auth/login
Request: { phone: string; password: string }
Response: { token: string; user: User }

// 注册
POST /api/auth/register
Request: { username: string; phone: string; password: string }
Response: { token: string; user: User }

// 获取用户信息
GET /api/users/:id
Response: { user: User }

// 信用记录
GET /api/users/:id/credit-records
Response: { records: CreditRecord[] }
```

### 4.2 工具相关

```typescript
// 工具信息
interface Tool {
  id: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  dailyPrice: number;
  deposit: number;
  images: string[];
  ownerId: number;
  owner: User;
  location: string;
  lat: number;
  lng: number;
  availableSlots: TimeSlot[];
  rating: number;
  reviewCount: number;
  status: 'active' | 'inactive' | 'rented';
  createdAt: string;
}

interface TimeSlot {
  startDate: string;
  endDate: string;
}

// 工具列表
GET /api/tools
Query: { page?: number; pageSize?: number; category?: string; keyword?: string; sort?: string }
Response: { list: Tool[]; total: number }

// 工具详情
GET /api/tools/:id
Response: { tool: Tool }

// 发布工具
POST /api/tools
Request: { title, description, category, condition, dailyPrice, deposit, images, availableSlots }
Response: { tool: Tool }

// 更新工具
PUT /api/tools/:id
Request: Partial<Tool>
Response: { tool: Tool }

// 我的发布
GET /api/my/tools
Response: { list: Tool[] }
```

### 4.3 订单相关

```typescript
// 订单信息
interface Order {
  id: number;
  toolId: number;
  tool: Tool;
  borrowerId: number;
  borrower: User;
  lenderId: number;
  lender: User;
  startDate: string;
  endDate: string;
  days: number;
  dailyPrice: number;
  totalRent: number;
  deposit: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'picked' | 'returned' | 'completed' | 'cancelled' | 'disputed';
  pickupPhotos: string[];
  returnPhotos: string[];
  depositRefunded: boolean;
  depositRefundAmount: number;
  damageDescription?: string;
  createdAt: string;
}

// 创建订单
POST /api/orders
Request: { toolId, startDate, endDate }
Response: { order: Order }

// 订单列表
GET /api/orders
Query: { status?: string; role?: 'borrower' | 'lender' }
Response: { list: Order[] }

// 订单详情
GET /api/orders/:id
Response: { order: Order }

// 确认订单
POST /api/orders/:id/confirm

// 确认取件（借出）
POST /api/orders/:id/pickup
Request: { photos: string[] }

// 确认归还
POST /api/orders/:id/return
Request: { photos: string[]; condition: 'good' | 'damaged'; damageDescription?: string; refundAmount?: number }

// 完成订单
POST /api/orders/:id/complete
```

### 4.4 评价相关

```typescript
interface Review {
  id: number;
  orderId: number;
  toolId: number;
  userId: number;
  user: User;
  rating: number;
  content: string;
  images: string[];
  createdAt: string;
}

// 工具评价列表
GET /api/tools/:id/reviews
Response: { list: Review[]; total: number }

// 发表评价
POST /api/reviews
Request: { orderId, toolId, rating, content, images }
Response: { review: Review }
```

### 4.5 后台管理

```typescript
// 数据概览
GET /api/admin/stats
Response: {
  totalUsers: number;
  totalTools: number;
  totalOrders: number;
  totalRevenue: number;
  dailyStats: { date: string; orders: number; revenue: number }[];
}

// 品类分析
GET /api/admin/category-stats
Response: {
  categories: { name: string; count: number; demand: number; supply: number }[];
  highDemandCategories: { name: string; demand: number; gap: number }[];
}

// 用户管理
GET /api/admin/users
Response: { list: User[]; total: number }

// 工具管理
GET /api/admin/tools
Response: { list: Tool[]; total: number }
```

## 5. 服务端架构图

```mermaid
graph TD
    subgraph 路由层
        R1["auth.routes.ts"]
        R2["tools.routes.ts"]
        R3["orders.routes.ts"]
        R4["reviews.routes.ts"]
        R5["users.routes.ts"]
        R6["admin.routes.ts"]
    end
    
    subgraph 服务层
        S1["AuthService"]
        S2["ToolService"]
        S3["OrderService"]
        S4["ReviewService"]
        S5["UserService"]
        S6["AdminService"]
    end
    
    subgraph 数据访问层
        D1["UserRepository"]
        D2["ToolRepository"]
        D3["OrderRepository"]
        D4["ReviewRepository"]
        D5["CreditRepository"]
    end
    
    subgraph 数据库
        DB[(SQLite)]
    end
    
    R1 --> S1
    R2 --> S2
    R3 --> S3
    R4 --> S4
    R5 --> S5
    R6 --> S6
    
    S1 --> D1
    S2 --> D2
    S3 --> D3
    S4 --> D4
    S5 --> D1
    S5 --> D5
    S6 --> D1
    S6 --> D2
    S6 --> D3
    
    D1 --> DB
    D2 --> DB
    D3 --> DB
    D4 --> DB
    D5 --> DB
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USERS {
        int id PK
        string username
        string phone
        string password_hash
        string avatar
        int credit_score
        datetime created_at
    }
    
    TOOLS {
        int id PK
        string title
        text description
        string category
        string condition
        decimal daily_price
        decimal deposit
        text images_json
        int owner_id FK
        string location
        decimal lat
        decimal lng
        decimal rating
        int review_count
        string status
        datetime created_at
    }
    
    ORDERS {
        int id PK
        int tool_id FK
        int borrower_id FK
        int lender_id FK
        date start_date
        date end_date
        int days
        decimal daily_price
        decimal total_rent
        decimal deposit
        decimal total_amount
        string status
        text pickup_photos_json
        text return_photos_json
        boolean deposit_refunded
        decimal deposit_refund_amount
        text damage_description
        datetime created_at
    }
    
    REVIEWS {
        int id PK
        int order_id FK
        int tool_id FK
        int user_id FK
        int rating
        text content
        text images_json
        datetime created_at
    }
    
    CREDIT_RECORDS {
        int id PK
        int user_id FK
        int change_amount
        string reason
        string type
        datetime created_at
    }
    
    TOOL_AVAILABLE_SLOTS {
        int id PK
        int tool_id FK
        date start_date
        date end_date
    }
    
    USERS ||--o{ TOOLS : "发布"
    USERS ||--o{ ORDERS : "作为借方"
    USERS ||--o{ ORDERS : "作为出租方"
    TOOLS ||--o{ ORDERS : "被租借"
    TOOLS ||--o{ TOOL_AVAILABLE_SLOTS : "可用时段"
    ORDERS ||--o| REVIEWS : "有评价"
    USERS ||--o{ CREDIT_RECORDS : "有信用记录"
```

### 6.2 数据库初始化 SQL

```sql
-- 用户表
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  avatar VARCHAR(255),
  credit_score INTEGER DEFAULT 100,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 工具表
CREATE TABLE tools (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  condition VARCHAR(20) NOT NULL,
  daily_price DECIMAL(10,2) NOT NULL,
  deposit DECIMAL(10,2) NOT NULL,
  images_json TEXT,
  owner_id INTEGER NOT NULL,
  location VARCHAR(200),
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  rating DECIMAL(2,1) DEFAULT 5.0,
  review_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- 工具可用时段表
CREATE TABLE tool_available_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tool_id INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  FOREIGN KEY (tool_id) REFERENCES tools(id)
);

-- 订单表
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tool_id INTEGER NOT NULL,
  borrower_id INTEGER NOT NULL,
  lender_id INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days INTEGER NOT NULL,
  daily_price DECIMAL(10,2) NOT NULL,
  total_rent DECIMAL(10,2) NOT NULL,
  deposit DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  pickup_photos_json TEXT,
  return_photos_json TEXT,
  deposit_refunded BOOLEAN DEFAULT 0,
  deposit_refund_amount DECIMAL(10,2),
  damage_description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tool_id) REFERENCES tools(id),
  FOREIGN KEY (borrower_id) REFERENCES users(id),
  FOREIGN KEY (lender_id) REFERENCES users(id)
);

-- 评价表
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  tool_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  content TEXT,
  images_json TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (tool_id) REFERENCES tools(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 信用记录表
CREATE TABLE credit_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  change_amount INTEGER NOT NULL,
  reason VARCHAR(200) NOT NULL,
  type VARCHAR(20) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 索引
CREATE INDEX idx_tools_category ON tools(category);
CREATE INDEX idx_tools_owner ON tools(owner_id);
CREATE INDEX idx_orders_borrower ON orders(borrower_id);
CREATE INDEX idx_orders_lender ON orders(lender_id);
CREATE INDEX idx_orders_tool ON orders(tool_id);
CREATE INDEX idx_reviews_tool ON reviews(tool_id);
CREATE INDEX idx_credit_user ON credit_records(user_id);
```
