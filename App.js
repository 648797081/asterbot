import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [page, setPage] = useState("home");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [quantity, setQuantity] = useState(0.001);
  const [cycles, setCycles] = useState(10);
  const [delay, setDelay] = useState(1);

  const [taskId, setTaskId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);

  // 启动交易
  const startTrade = async () => {
    setProgress(0);
    setLogs(["🚀 Trading started..."]);

    try {
      const response = await axios.post("/api/start-trade", {
        apiKey,
        apiSecret,
        symbol,
        quantity,
        cycles,
        delay,
      });

      if (response.data.taskId) {
        setTaskId(response.data.taskId);
        setLogs((prev) => [...prev, "✅ Trade execution started on backend."]);
      } else {
        setLogs((prev) => [...prev, "❌ Failed to start trade"]);
      }
    } catch (error) {
      setLogs((prev) => [...prev, `❌ Network error: ${error.message}`]);
    }
  };

  // 轮询进度
  useEffect(() => {
    if (!taskId) return;

    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`/api/progress/${taskId}`);
        const data = res.data;

        if (data.total > 0) {
          setProgress(Math.min((data.current / data.total) * 100, 100));
        }

        setLogs((prev) => {
          const newLogs = [...prev];
          newLogs[newLogs.length - 1] = `📊 Progress: ${data.current}/${data.total}, status: ${data.status}`;
          return newLogs;
        });

        if (data.status === "done") {
          clearInterval(interval);
          setLogs((prev) => [...prev, "🎉 Trading completed."]);
        }
      } catch (err) {
        console.error("Progress polling error:", err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [taskId]);

  // 首页
  if (page === "home") {
    return (
      <div className="container">
        <header className="header">
          <h1 className="title">🌌 Welcome to AsterBot</h1>
          <p className="subtitle">
            Automated trading assistant. Manage your strategy with ease.
          </p>
        </header>
        <button className="big-btn" onClick={() => setPage("trade")}>
          🚀 Launch App
        </button>

        {/* Aster 直达链接 */}
        <a
          href="https://www.asterdex.com/zh-CN/referral/FB85A7"
          target="_blank"
          rel="noopener noreferrer"
          className="big-btn"
          style={{ marginTop: "20px", backgroundColor: "#4CAF50" }}
        >
          🌐 Go to AsterDex
        </a>
      </div>
    );
  }

  // 交易页面
  return (
    <div className="container">
      <header className="header">
        <h1 className="title">AsterBot Trading</h1>
        {/* 在交易页的标题旁边加直达链接 */}
        <a
          href="https://www.asterdex.com/zh-CN/referral/FB85A7"
          target="_blank"
          rel="noopener noreferrer"
          style={{ marginLeft: "20px", fontSize: "16px", color: "#4CAF50" }}
        >
          🌐 AsterDex
        </a>
      </header>

      <div className="card">
        <h2>Trade Settings</h2>
        <p className="description">
          Enter your API credentials and trading parameters below.
          <br />
          AsterBot will use these settings to execute automated trades.
        </p>

        <label>API Key</label>
        <input
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your API Key"
        />

        <label>API Secret</label>
        <input
          value={apiSecret}
          onChange={(e) => setApiSecret(e.target.value)}
          placeholder="Enter your API Secret"
        />

        <label>Symbol</label>
        <input
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="e.g. BTCUSDT"
        />

        <label>Quantity</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(parseFloat(e.target.value))}
        />

        <label>Cycles</label>
        <input
          type="number"
          value={cycles}
          onChange={(e) => setCycles(parseInt(e.target.value))}
        />

        <label>Delay (seconds)</label>
        <input
          type="number"
          value={delay}
          onChange={(e) => setDelay(parseInt(e.target.value))}
        />

        <button className="start-btn" onClick={startTrade}>
          🚀 Start Trading
        </button>
      </div>

      <div className="card">
        <h2>Progress</h2>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="logs">
          {logs.map((log, i) => (
            <p key={i}>{log}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
