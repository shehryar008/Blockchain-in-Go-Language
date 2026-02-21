# Shehryar Ahmed Blockchain (Go + React)

A simple blockchain project implemented in **Go** with a **React** frontend.

---

## Features

* Block structure: `Index`, `Timestamp`, `Transactions`, `PrevHash`, `Hash`, `Nonce`
* Genesis block with first transaction: `22L-6997`
* Merkle tree for transactions in each block
* Add transactions as strings
* Proof-of-Work mining (adjustable difficulty, Mine button in UI)
* View complete blockchain
* Search transactions in blockchain
* User Interface built with React for easy interaction

---

## Project Structure

```
shehryar-blockchain-project/
├── backend/
│   ├── main.go
│   └── blockchain.go
├── frontend/
│   ├── package.json
│   ├── src/
│   │   ├── index.js
│   │   └── App.jsx
│   └── public/
│       └── index.html
└── README.md
```

---

## Setup Instructions

### 1. Backend (Go)

```bash
cd backend
go mod init shehryar.blockchain
# copy main.go and blockchain.go here
go run .
```

* Backend server will run on `http://localhost:8080`
* Endpoints:

  * `POST /tx` → Add transaction
  * `POST /mine` → Mine pending transactions
  * `GET /chain` → View blockchain
  * `GET /search?q=...` → Search transactions
  * `GET /info` → Blockchain info

---

### 2. Frontend (React)

```bash
cd frontend
npm install
npm start
```

* React app runs on `http://localhost:3000`
* UI features:

  * Add transaction
  * Mine pending transactions
  * View blockchain
  * Search transactions

---

## Notes

* Blockchain Name: **Shehryar Ahmed**
* First Transaction (Genesis): **22L-6997**
* Mining Difficulty: 4 (adjustable in `main.go`)


