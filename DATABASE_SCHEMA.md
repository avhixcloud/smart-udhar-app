# Smart Udhar Manager — Database Schema

The application uses MongoDB Atlas with Mongoose for data storage.

## Collections

### 1. Users

Stores registered user/account information.

Main fields:
- name
- email
- password
- createdAt

### 2. Customers

Stores shop customer information.

Main fields:
- name
- phone
- address
- totalUdhar
- createdAt

### 3. Products

Stores inventory/product information.

Main fields:
- name
- category
- price
- stock
- lowStockThreshold
- createdAt

### 4. Sales

Stores sales transactions.

Main fields:
- customer
- products
- totalAmount
- paidAmount
- udharAmount
- createdAt

### 5. Payments

Stores payments made against customer udhar.

Main fields:
- customer
- amount
- paymentDate
- notes

### 6. Udhar Transactions

Stores credit/debit transaction records.

Main fields:
- customer
- type
- amount
- description
- createdAt

## Relationships

```text
User
 │
 ├── Customers
 │      │
 │      ├── Sales
 │      ├── Payments
 │      └── Udhar Transactions
 │
 └── Products