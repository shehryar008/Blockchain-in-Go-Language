import React, { useEffect, useState } from "react";

export default function App() {
  const [tx, setTx] = useState("");
  const [chain, setChain] = useState(null);
  const [query, setQuery] = useState("");
  const [searchRes, setSearchRes] = useState([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [copiedHash, setCopiedHash] = useState(null); 
  const api = "http://localhost:8080";

  useEffect(() => {
    fetchChain();
  }, []);

  async function fetchChain() {
    try {
      const res = await fetch(`${api}/chain`);
      const data = await res.json();
      setChain(data);
    } catch (err) {
      console.error("fetchChain:", err);
    }
  }

  async function addTx() {
    if (!tx.trim()) return alert("Enter a transaction");
    try {
      await fetch(`${api}/tx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tx }),
      });
      setTx("");
      fetchChain();
    } catch (err) {
      console.error("addTx:", err);
    }
  }

  async function mine() {
    if (!chain?.pending_txns?.length) return alert("No pending transactions");
    setLoadingMine(true);
    try {
      const res = await fetch(`${api}/mine`, { method: "POST" });
      if (res.status !== 201) {
        const err = await res.json();
        alert(JSON.stringify(err));
        setLoadingMine(false);
        return;
      }
      fetchChain();
    } catch (err) {
      console.error("mine:", err);
    }
    setLoadingMine(false);
  }

  async function doSearch() {
    if (!query.trim()) return;
    try {
      const res = await fetch(`${api}/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSearchRes(data);
    } catch (err) {
      console.error("doSearch:", err);
    }
  }

  function highlightTx(txText) {
    if (!query.trim()) return txText;
    const parts = txText.split(new RegExp(`(${escapeRegExp(query)})`, "gi"));
    return parts.map((p, i) =>
      p.toLowerCase() === query.toLowerCase() ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>
    );
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function shortHash(h, front = 8, back = 8) {
    if (!h) return "";
    if (h.length <= front + back + 3) return h;
    return `${h.slice(0, front)}...${h.slice(-back)}`;
  }

  async function copyHash(h) {
    try {
      await navigator.clipboard.writeText(h);
      setCopiedHash(h);
      setTimeout(() => setCopiedHash(null), 1500);
    } catch (err) {
      console.error("copyHash:", err);
      alert("Copy failed — please select and copy manually.");
    }
  }

  // Styles (inline objects) for quick copy-paste; tweak as you like
  const styles = {
    page: { padding: 24, fontFamily: "'Inter', Arial, sans-serif", background: "#f3f6fb", minHeight: "100vh" },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 18,
    },
    title: { fontSize: 22, margin: 0, color: "#0b2b4a" },
    controls: { display: "flex", gap: 8, alignItems: "center" },
    input: { padding: "8px 10px", borderRadius: 6, border: "1px solid #d6e0ef", width: 340 },
    btnPrimary: {
      padding: "8px 12px",
      borderRadius: 6,
      border: "none",
      background: "linear-gradient(90deg,#3b82f6,#6366f1)",
      color: "white",
      cursor: "pointer",
      boxShadow: "0 3px 8px rgba(99,102,241,0.18)",
    },
    btnSecondary: {
      padding: "8px 12px",
      borderRadius: 6,
      border: "1px solid #cbd5e1",
      background: "white",
      cursor: "pointer",
    },
    section: { marginBottom: 20 },
    pendingCard: {
      background: "linear-gradient(180deg,#fff,#f9fbff)",
      padding: 12,
      borderRadius: 10,
      boxShadow: "0 6px 18px rgba(11,43,74,0.06)",
      border: "1px solid rgba(59,130,246,0.08)",
    },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12 },
    blockCard: {
      background: "white",
      padding: 14,
      borderRadius: 10,
      boxShadow: "0 6px 18px rgba(11,43,74,0.06)",
      border: "1px solid rgba(11,43,74,0.04)",
      display: "flex",
      flexDirection: "column",
      gap: 8,
    },
    genesisCard: {
      border: "2px solid #f59e0b",
      background: "linear-gradient(180deg,#fff7ed,#fffaf0)",
    },
    smallMono: { fontFamily: "monospace", fontSize: 12, color: "#0b2b4a" },
    hashRow: { display: "flex", alignItems: "center", gap: 8 },
    hashText: {
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      fontFamily: "monospace",
      fontSize: 12,
      color: "#0b2b4a",
      maxWidth: "100%",
      display: "inline-block",
    },
    copyBtn: {
      padding: "6px 8px",
      borderRadius: 6,
      border: "none",
      background: "#e6eefc",
      cursor: "pointer",
      fontSize: 12,
    },
    txList: { paddingLeft: 18, margin: 0 },
    badge: {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: 999,
      background: "#eef2ff",
      color: "#3730a3",
      fontSize: 12,
      fontWeight: 600,
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Shehryar Ahmed Blockchain</h1>

        <div style={styles.controls}>
          <input
            style={styles.input}
            value={tx}
            onChange={(e) => setTx(e.target.value)}
            placeholder="Add transaction (string)..."
          />
          <button style={styles.btnPrimary} onClick={addTx}>
            Add Tx
          </button>
          <button
            style={{ ...styles.btnPrimary, marginLeft: 6 }}
            onClick={mine}
            disabled={loadingMine}
          >
            {loadingMine ? "Mining..." : "Mine"}
          </button>
        </div>
      </div>

      {/* Pending */}
      <section style={styles.section}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <h3 style={{ margin: 0 }}>Pending Transactions</h3>
          <div style={styles.badge}>{chain?.pending_txns?.length ?? 0} pending</div>
        </div>

        <div style={{ ...styles.pendingCard, marginBottom: 8 }}>
          {chain?.pending_txns?.length ? (
            <ul style={styles.txList}>
              {chain.pending_txns.map((p, i) => (
                <li key={i} style={{ marginBottom: 6 }}>{highlightTx(p)}</li>
              ))}
            </ul>
          ) : (
            <div style={{ color: "#64748b" }}>No pending transactions</div>
          )}
        </div>
      </section>

      {/* Search */}
      <section style={styles.section}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
          <input
            style={{ ...styles.input, width: 380 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions (press Search)"
          />
          <button style={styles.btnSecondary} onClick={doSearch}>
            Search
          </button>
          <button style={styles.btnSecondary} onClick={() => { setQuery(""); setSearchRes([]); }}>
            Clear
          </button>
        </div>

        <div>
          {searchRes?.length ? (
            <pre style={{ background: "#fff", padding: 12, borderRadius: 8 }}>{JSON.stringify(searchRes, null, 2)}</pre>
          ) : (
            <div style={{ color: "#64748b" }}>No search results</div>
          )}
        </div>
      </section>

      {/* Blocks grid */}
      <section style={styles.section}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}>Blocks</h3>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={styles.btnSecondary} onClick={fetchChain}>
              Refresh
            </button>
            <div style={{ alignSelf: "center", color: "#475569" }}>
              Difficulty: <span style={{ fontWeight: 700 }}>{chain?.difficulty ?? "-"}</span>
            </div>
          </div>
        </div>

        <div style={styles.grid}>
          {chain?.chain?.map((blk) => {
            const isGenesis = blk.index === 0;
            return (
              <div
                key={blk.index}
                style={{ ...styles.blockCard, ...(isGenesis ? styles.genesisCard : {}) }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, color: "#0b2b4a", fontWeight: 700 }}>Block #{blk.index}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{new Date(blk.timestamp).toLocaleString()}</div>
                  </div>
                  {isGenesis && <div style={{ ...styles.badge, background: "#fff7ed", color: "#b45309" }}>GENESIS</div>}
                </div>

                <div style={{ marginTop: 6 }}>
                  <div style={{ marginBottom: 6, color: "#334155", fontSize: 13 }}>Transactions ({blk.transactions.length})</div>
                  <ul style={{ paddingLeft: 18, margin: 0 }}>
                    {blk.transactions.map((t, i) => (
                      <li key={i} style={{ marginBottom: 6, color: "#0b2b4a" }}>{highlightTx(t)}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ marginTop: 8 }}>
                  <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                    <div style={{ fontSize: 12, color: "#334155", minWidth: 60 }}>Nonce</div>
                    <div style={styles.smallMono}>{blk.nonce}</div>
                  </div>

                  <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                    <div style={{ fontSize: 12, color: "#334155", minWidth: 60 }}>Merkle</div>
                    <div style={{ ...styles.hashRow, flex: 1 }}>
                      <span style={{ ...styles.hashText }} title={blk.merkle_root}>{shortHash(blk.merkle_root)}</span>
                      <button style={styles.copyBtn} onClick={() => copyHash(blk.merkle_root)}>
                        {copiedHash === blk.merkle_root ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <div style={{ fontSize: 12, color: "#334155", minWidth: 60 }}>Hash</div>
                    <div style={{ ...styles.hashRow, flex: 1 }}>
                      <span style={{ ...styles.hashText }} title={blk.hash}>{shortHash(blk.hash)}</span>
                      <button style={styles.copyBtn} onClick={() => copyHash(blk.hash)}>
                        {copiedHash === blk.hash ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: 8, fontSize: 11, color: "#94a3b8" }}>
                    Prev: <span style={{ fontFamily: "monospace" }} title={blk.prev_hash}>{shortHash(blk.prev_hash)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}