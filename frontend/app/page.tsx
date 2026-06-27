"use client";
import { useState, useEffect } from "react";
import { PredictionPage } from "./components/PredictionPage";
import { AdminPanel } from "./components/AdminPanel";

export interface Prediction {
  id: string;
  timestamp: string;
  crypto: string;
  model: string;
  current_price: number;
  predicted_price: number;
  price_change: number;
  rmse: number;
  mae: number;
  r2: number;
  recommendation: "BUY" | "SELL" | "HOLD";
  confidence: number;
  risk: "Low" | "Medium" | "High";
}

export default function ProtectedPage() {
  const [activePage, setActivePage] = useState<"main" | "admin">("main");
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  // Load predictions from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("predictions");
    if (saved) {
      try {
        setPredictions(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse predictions from localStorage", e);
      }
    }
  }, []);

  // Save predictions to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("predictions", JSON.stringify(predictions));
  }, [predictions]);

  const addPrediction = (prediction: Prediction) => {
    setPredictions(prev => [prediction, ...prev]);
  };

  const deletePrediction = (id: string) => {
    setPredictions(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] font-mono">
      <div className="max-w-[1200px] mx-auto px-5 py-10">
        {/* Navigation */}
        <div className="mb-10 bg-white/95 border-2 border-gray-200 rounded-xl p-2 shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={() => setActivePage("main")}
              className={`flex-1 px-6 py-4 uppercase tracking-[2px] transition-all rounded-lg ${
                activePage === "main"
                  ? "bg-[#1e40af] text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              Prediksi
            </button>
            <button
              onClick={() => setActivePage("admin")}
              className={`flex-1 px-6 py-4 uppercase tracking-[2px] transition-all rounded-lg ${
                activePage === "admin"
                  ? "bg-[#1e40af] text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              Admin Panel
            </button>
          </div>
        </div>

        {/* Page Content */}
        {activePage === "main" ? (
          <PredictionPage onAddPrediction={addPrediction} predictions={predictions} />
        ) : (
          <AdminPanel predictions={predictions} onDeletePrediction={deletePrediction} />
        )}

        {/* Footer */}
        <div className="text-center mt-12 bg-white/95 border-2 border-gray-200 rounded-xl p-6 text-xs text-gray-600 shadow-sm">
          © 2026 Crypto Price Predictor - Hybrid Deep Learning Research Project
        </div>
      </div>
    </div>
  );
}
