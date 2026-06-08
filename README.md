# Point of Sale (POS) System

A web-based Point of Sale (POS) application designed to manage products, process sales transactions, track transaction history, and generate printed receipts through thermal printer integration.

## Features

- Product Management
  - Add, edit, and delete products
  - Manage product categories, prices, and stock

- Sales Transactions
  - Shopping cart functionality
  - Multiple payment methods
  - Automatic total calculation
  - Change calculation for cash payments

- Transaction History
  - View transaction records
  - Daily sales summary
  - Total sales statistics
  - Filter transactions by date and payment method

- Thermal Printer Integration
  - Print transaction receipts
  - USB thermal printer support
  - Receipt formatting with ESC/POS

## Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend Service
- Node.js
- Express.js

### Libraries & Tools
- LocalStorage
- ESC/POS
- ESC/POS USB
- CORS
- Body Parser

## Project Structure

```text
index.html
script.js
style.css
print-server.js
package.json
```

## Screenshots

### Cashier Page
![Cashier Page](screenshots/cashier-interface.jpg)

### Product Management
![Product Management](screenshots/products-page.jpg)

### Transaction History
![Transaction History](screenshots/sales-history.jpg)

## Installation

1. Clone the repository

```bash
git clone https://github.com/life4ninid/point-of-sale-system.git
```

2. Install dependencies

```bash
npm install
```

3. Run the print server

```bash
npm start
```

4. Open the application in your browser

## Learning Outcomes

This project helped strengthen my understanding of:

- JavaScript application development
- Product and transaction management systems
- Local data persistence
- REST API integration
- Thermal printer communication
- User interface design for business applications

## Author

Nydia Havina