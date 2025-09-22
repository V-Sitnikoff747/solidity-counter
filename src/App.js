import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import './App.css';

const contractAddress = "0xd9145CCE52D386f254917e481eB44e9943F39138";

const contractABI = [
  {
    "inputs": [],
    "name": "count",
    "outputs": [{ "internalType": "int256", "name": "", "type": "int256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decrement",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getCount",
    "outputs": [{ "internalType": "int256", "name": "", "type": "int256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "increment",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "int256", "name": "_value", "type": "int256" }],
    "name": "setCount",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

function App() {
  const [count, setCount] = useState(null);
  const [newValue, setNewValue] = useState("");
  const [contract, setContract] = useState(null);

  useEffect(() => {
    async function init() {
      if (!window.ethereum) {
        alert("Установите MetaMask!");
        return;
      }

      try {
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contractInstance = new ethers.Contract(contractAddress, contractABI, signer);
        setContract(contractInstance);

        const currentCount = await contractInstance.getCount();
        setCount(Number(currentCount));
      } catch (error) {
        console.error("Ошибка инициализации:", error);
      }
    }

    init();
  }, []);

  const updateCount = async () => {
    if (!contract) return;
    try {
      const currentCount = await contract.getCount();
      setCount(Number(currentCount));
    } catch (error) {
      console.error("Ошибка при обновлении значения:", error);
    }
  };

  const increment = async () => {
    if (!contract) return;
    try {
      const tx = await contract.increment();
      await tx.wait();
      updateCount();
    } catch (error) {
      console.error("Ошибка при increment:", error);
    }
  };

  const decrement = async () => {
    if (!contract) return;
    try {
      const tx = await contract.decrement();
      await tx.wait();
      updateCount();
    } catch (error) {
      console.error("Ошибка при decrement:", error);
    }
  };

  const setCounter = async () => {
    if (!contract || newValue === "") return;
    try {
      const tx = await contract.setCount(parseInt(newValue));
      await tx.wait();
      setNewValue("");
      updateCount();
    } catch (error) {
      console.error("Ошибка при setCount:", error);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "600px", height: "auto" }}>
      <div className="card text-center">
        <div className="card-header">
          <h1>Counter DApp</h1>
        </div>
        <div className="card-body">
          <h2 className="card-title">
            Текущее значение:{" "}
            <span className="badge bg-primary fs-4">
              {typeof count === "number" ? count : "Загрузка..."}
            </span>
          </h2>

          <div className="d-flex justify-content-center my-4 gap-3">
            <button className="btn btn-success btn-lg" onClick={increment}>+ Increment</button>
            <button className="btn btn-danger btn-lg" onClick={decrement}>- Decrement</button>
          </div>

          <div className="input-group mb-3 w-50 mx-auto">
            <input
              type="number"
              className="form-control"
              placeholder="Новое значение"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
            />
            <button className="btn btn-secondary" onClick={setCounter}>Установить</button>
          </div>
        </div>

        <div className="card-footer text-muted">
          Контракт: <code>{contractAddress.slice(0, 6)}...{contractAddress.slice(-4)}</code>
        </div>
      </div>
    </div>
  );
}

export default App;
