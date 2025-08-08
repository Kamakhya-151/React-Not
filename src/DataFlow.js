import React, { useState, useEffect } from "react";
import "./DataFlow.css";

// Utility: parse the text file (JSON array) into UI structure
const parseData = (text) => {
  try {
    const raw = JSON.parse(text);
    return raw.map(item => ({
      user: { name: item.User, ip: item.clientIP },
      host: { ip: item.clientIP },
      svm: { lifIp: item.DataLIF },
      volume: { name: item.File },
      stats: {
        nbladeLatency: item.nbladeLatency,
        dbbladeLatency: item.dbbladeLatency,
        spinhitLatency: item.Spinhitlatency ?? item.spinhitLatency // covers both spellings
      }
    }));
  } catch {
    return [];
  }
};

const colors = ["#FEBE6D", "#6DE7BE", "#A189FE", "#F87979", "#84A2FF"];
const titles = ["User", "Host (IP)", "SVM (LIF IP)", "Volume", "Stats"];

const Tooltip = ({ children, text }) => (
  <span className="tooltip">
    {children}
    <span className="tooltip-text">{text}</span>
  </span>
);

const Block = ({ label, title, tooltip, color }) => (
  <div className="block-wrapper">
    <div className="block-title">{title}</div>
    <Tooltip text={tooltip}>
      <div className="block" style={{ borderColor: color }}>{label}</div>
    </Tooltip>
  </div>
);

function DataFlow() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");

  // Fetch file from /public/gen_data.txt
  useEffect(() => {
    fetch(process.env.PUBLIC_URL + "/gen_data.txt")
      .then(res => res.text())
      .then(text => setData(parseData(text)))
      .catch(() => setData([]));
  }, []);

  // Filter by user name
  const filtered = data.filter(row =>
    row.user.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dataflow-bg">
      <div className="dataflow">
        <div className="header-search-row">
          <input
            type="text"
            placeholder="Search users..."
            className="search-bar"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="rows">
          {filtered.map((row, idx) => (
            <div className="flow-row" key={idx}>
              <Block
                title={titles[0]}
                label={row.user.name}
                color={colors[0]}
                tooltip={`IP: ${row.user.ip}`}
              />
              <ConnectionLine />
              <Block
                title={titles[1]}
                label={row.host.ip}
                color={colors[1]}
                tooltip={`Host IP: ${row.host.ip}`}
              />
              <ConnectionLine />
              <Block
                title={titles[2]}
                label={row.svm.lifIp}
                color={colors[2]}
                tooltip={`SVM LIF: ${row.svm.lifIp}`}
              />
              <ConnectionLine />
              <Block
                title={titles[3]}
                label={row.volume.name}
                color={colors[3]}
                tooltip={`File: ${row.volume.name}`}
              />
              <ConnectionLine />
              <Block
                title={titles[4]}
                label="Stats"
                color={colors[4]}
                tooltip={
                  `nbladeLatency: ${row.stats.nbladeLatency} ms\n` +
                  `dbbladeLatency: ${row.stats.dbbladeLatency} ms\n` +
                  `spinhitLatency: ${row.stats.spinhitLatency} ms`
                }
              />
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="no-results">No users found.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConnectionLine() {
  return (
    <svg className="connection" width="40" height="32" aria-hidden="true">
      <line
        x1="0"
        y1="16"
        x2="40"
        y2="16"
        stroke="#b6b6d6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4,6"
        opacity="0.6"
      />
    </svg>
  );
}

export default DataFlow;
