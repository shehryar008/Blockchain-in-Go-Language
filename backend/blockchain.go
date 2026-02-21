package main

import (
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Block struct {
	Index      int      `json:"index"`
	Timestamp  string   `json:"timestamp"`
	Txns       []string `json:"transactions"`
	MerkleRoot string   `json:"merkle_root"`
	PrevHash   string   `json:"prev_hash"`
	Hash       string   `json:"hash"`
	Nonce      int64    `json:"nonce"`
}

type Blockchain struct {
	Name        string
	Chain       []Block
	PendingTxns []string
	Difficulty  int
	mu          sync.Mutex
}

func sha256hex(s string) string {
	h := sha256.Sum256([]byte(s))
	return hex.EncodeToString(h[:])
}

func merkleRoot(txns []string) string {
	if len(txns) == 0 {
		return ""
	}
	hashes := make([]string, len(txns))
	for i, t := range txns {
		hashes[i] = sha256hex(t)
	}
	for len(hashes) > 1 {
		if len(hashes)%2 == 1 {
			hashes = append(hashes, hashes[len(hashes)-1])
		}
		var next []string
		for i := 0; i < len(hashes); i += 2 {
			concat := hashes[i] + hashes[i+1]
			next = append(next, sha256hex(concat))
		}
		hashes = next
	}
	return hashes[0]
}

func calculateHash(b Block) string {
	record := strconv.Itoa(b.Index) + b.Timestamp + b.MerkleRoot + b.PrevHash + strconv.FormatInt(b.Nonce, 10)
	return sha256hex(record)
}

func NewBlockchain(name string, firstTx string, difficulty int) *Blockchain {
	bc := &Blockchain{Name: name, Difficulty: difficulty}
	gen := Block{
		Index:     0,
		Timestamp: time.Now().UTC().Format(time.RFC3339),
		Txns:      []string{firstTx},
		PrevHash:  "",
		Nonce:     0,
	}
	gen.MerkleRoot = merkleRoot(gen.Txns)
	gen.Hash = calculateHash(gen)
	bc.Chain = append(bc.Chain, gen)
	return bc
}

func (bc *Blockchain) AddTransaction(tx string) {
	bc.mu.Lock()
	defer bc.mu.Unlock()
	bc.PendingTxns = append(bc.PendingTxns, tx)
}

func (bc *Blockchain) proofOfWork(block *Block) string {
	target := strings.Repeat("0", bc.Difficulty)
	for {
		hash := calculateHash(*block)
		if strings.HasPrefix(hash, target) {
			return hash
		}
		block.Nonce++
	}
}

func (bc *Blockchain) MinePending() Block {
	bc.mu.Lock()
	defer bc.mu.Unlock()
	newBlock := Block{
		Index:     len(bc.Chain),
		Timestamp: time.Now().UTC().Format(time.RFC3339),
		Txns:      append([]string{}, bc.PendingTxns...),
		PrevHash:  bc.Chain[len(bc.Chain)-1].Hash,
		Nonce:     0,
	}
	newBlock.MerkleRoot = merkleRoot(newBlock.Txns)
	newBlock.Hash = bc.proofOfWork(&newBlock)
	bc.Chain = append(bc.Chain, newBlock)
	bc.PendingTxns = []string{}
	return newBlock
}

func (bc *Blockchain) Search(query string) []map[string]interface{} {
	bc.mu.Lock()
	defer bc.mu.Unlock()
	q := strings.ToLower(query)
	var results []map[string]interface{}
	for _, blk := range bc.Chain {
		for idx, tx := range blk.Txns {
			if strings.Contains(strings.ToLower(tx), q) {
				results = append(results, map[string]interface{}{
					"block_index": blk.Index,
					"tx_index":    idx,
					"transaction": tx,
					"block_hash":  blk.Hash,
				})
			}
		}
	}
	return results
}
