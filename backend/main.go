package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
)

var bc *Blockchain

func main() {
	name := "Shehryar Ahmed"
	firstTx := "22L-6997"
	difficulty := 4

	bc = NewBlockchain(name, firstTx, difficulty)

	mux := http.NewServeMux()
	mux.HandleFunc("/tx", handleAddTx)
	mux.HandleFunc("/mine", handleMine)
	mux.HandleFunc("/chain", handleGetChain)
	mux.HandleFunc("/search", handleSearch)

	handler := corsMiddleware(mux)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Starting server on :%s\n", port)
	log.Fatal(http.ListenAndServe(":"+port, handler))
}

func handleAddTx(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	var payload struct {
		Tx string `json:"tx"`
	}
	json.NewDecoder(r.Body).Decode(&payload)
	if payload.Tx == "" {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	bc.AddTransaction(payload.Tx)
	w.WriteHeader(http.StatusCreated)
}

func handleMine(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	if len(bc.PendingTxns) == 0 {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	blk := bc.MinePending()
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(blk)
}

func handleGetChain(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(map[string]interface{}{
		"name":         bc.Name,
		"difficulty":   bc.Difficulty,
		"pending_txns": bc.PendingTxns,
		"chain":        bc.Chain,
	})
}

func handleSearch(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query().Get("q")
	if q == "" {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	res := bc.Search(q)
	json.NewEncoder(w).Encode(res)
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}
