import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Prediction } from "../page";

// API Configuration
const API_BASE_URL = "http://localhost:5001";

const modelMetrics = {
  "1": { name: "LSTMx4", rmse: 0.0456, mae: 0.0389, r2: 0.8923 },
  "2": { name: "CNNx4", rmse: 0.0334, mae: 0.0278, r2: 0.9234 },
  "3": { name: "LSTM-CNNx3", rmse: 0.0298, mae: 0.0245, r2: 0.9356 },
  "4": { name: "LSTMx2-CNNx2", rmse: 0.0267, mae: 0.0223, r2: 0.9445 },
  "5": { name: "LSTM-CNNx3", rmse: 0.0234, mae: 0.0189, r2: 0.9543 },
  "6": { name: "CNN-LSTMx3", rmse: 0.0289, mae: 0.0256, r2: 0.9378 },
  "7": { name: "CNNx2-LSTMx2", rmse: 0.0312, mae: 0.0267, r2: 0.9289 },
  "8": { name: "CNNx3-LSTM", rmse: 0.0245, mae: 0.0201, r2: 0.9512 },
  "9": { name: "LSTM-CNN-LSTM-CNN", rmse: 0.0223, mae: 0.0178, r2: 0.9589 },
  "10": { name: "CNN-LSTM-CNN-LSTM", rmse: 0.0198, mae: 0.0156, r2: 0.9645 },
};

// Updated crypto list to match available models
const cryptoNames: Record<string, string> = {
  BTC: "Bitcoin (BTC)",
  ETH: "Ethereum (ETH)",
  BNB: "Binance Coin (BNB)",
  SOL: "Solana (SOL)",
  DOGE: "Dogecoin (DOGE)",
  XRP: "Ripple (XRP)",
};

interface Props {
  onAddPrediction: (prediction: Prediction) => void;
  predictions: Prediction[];
}

export function PredictionPage({ onAddPrediction, predictions }: Props) {
  const [selectedCrypto, setSelectedCrypto] = useState("BTC");
  const [selectedModel, setSelectedModel] = useState("5");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [predictedPrice, setPredictedPrice] = useState(0);
  const [metrics, setMetrics] = useState(modelMetrics["5"]);
  const [priceChange, setPriceChange] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [risk, setRisk] = useState<"Low" | "Medium" | "High">("Medium");
  const [recommendation, setRecommendation] = useState<"BUY" | "SELL" | "HOLD">("BUY");
  const [responseTime, setResponseTime] = useState(0);
  const [inferenceTime, setInferenceTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendationNote, setRecommendationNote] = useState(
    "Pilih cryptocurrency dan model, lalu klik 'Prediksi Harga' untuk mendapatkan prediksi dari model AI.",
  );

  // Generate chart data
  const generateChartData = () => {
    const data = [];
    const basePrice = currentPrice || 45000;

    // Historical data (7 days)
    for (let i = 6; i >= 0; i--) {
      const variation = (Math.random() - 0.5) * 0.1;
      const price = basePrice * (1 + variation);
      data.push({
        day: `D-${i}`,
        actual: parseFloat(price.toFixed(2)),
        prediction: null,
      });
    }

    // Predicted data (next 3 days)
    for (let i = 1; i <= 3; i++) {
      const trend = (priceChange || 0) / 100;
      const variation = (Math.random() - 0.5) * 0.02;
      const price = basePrice * (1 + (trend * i) / 3 + variation);
      data.push({
        day: `D+${i}`,
        actual: i === 1 ? basePrice : null,
        prediction: parseFloat(price.toFixed(2)),
      });
    }

    return data;
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    setMetrics(modelMetrics[model as keyof typeof modelMetrics]);
  };

  const handlePredict = async () => {
    if (predictions.length >= 999) {
      alert("Batas maksimum 999 prediksi tercapai. Hapus beberapa data terlebih dahulu.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Call Flask API
      const startTime = performance.now();
      const response = await fetch(
        `${API_BASE_URL}/predict?crypto=${selectedCrypto.toLowerCase()}&model=${selectedModel}`
      );
      const endTime = performance.now();
      setResponseTime(endTime - startTime);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to get prediction");
      }

      const data = await response.json();

      // Update state with API response
      setCurrentPrice(data.current_price);
      setPredictedPrice(data.predicted_price);
      setPriceChange(data.price_change);
      setConfidence(data.confidence);
      setRisk(data.risk);
      setRecommendation(data.recommendation);
      setInferenceTime(data.inference_time_ms || 0);

      // Update metrics from API
      if (data.metrics) {
        setMetrics({
          name: data.model_name || modelMetrics[selectedModel as keyof typeof modelMetrics].name,
          rmse: data.metrics.rmse,
          mae: data.metrics.mae,
          r2: data.metrics.r2,
        });
      }

      // Generate recommendation note
      const isPositive = data.price_change > 0;
      let note = "";
      if (isPositive) {
        if (Math.abs(data.price_change) < 2) {
          note = `Model ${selectedModel} (${data.model_name}) mendeteksi tren positif stabil dengan volatilitas rendah (RMSE: ${data.metrics.rmse.toFixed(4)}). Rekomendasi ini berdasarkan analisis data historis dan pola pasar saat ini.`;
        } else if (Math.abs(data.price_change) < 4) {
          note = `Model ${selectedModel} (${data.model_name}) mendeteksi tren positif dengan volatilitas moderat (MAE: ${data.metrics.mae.toFixed(4)}). Rekomendasi ini berdasarkan analisis data historis dan pola pasar saat ini.`;
        } else {
          note = `Model ${selectedModel} (${data.model_name}) mendeteksi potensi kenaikan signifikan namun dengan volatilitas tinggi (R²: ${data.metrics.r2.toFixed(4)}). Pertimbangkan risk management yang ketat.`;
        }
      } else {
        if (Math.abs(data.price_change) < 2) {
          note = `Model ${selectedModel} (${data.model_name}) mendeteksi tren penurunan ringan (RMSE: ${data.metrics.rmse.toFixed(4)}). Pertimbangkan untuk wait-and-see atau exit position dengan kerugian minimal.`;
        } else if (Math.abs(data.price_change) < 4) {
          note = `Model ${selectedModel} (${data.model_name}) mendeteksi tren penurunan moderat (MAE: ${data.metrics.mae.toFixed(4)}). Rekomendasi untuk mengurangi exposure atau exit position.`;
        } else {
          note = `Model ${selectedModel} (${data.model_name}) mendeteksi potensi penurunan signifikan dengan volatilitas tinggi (R²: ${data.metrics.r2.toFixed(4)}). Pertimbangkan untuk segera exit position.`;
        }
      }
      setRecommendationNote(note);

      // Add to predictions history
      const prediction: Prediction = {
        id: `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        crypto: selectedCrypto,
        model: selectedModel,
        current_price: data.current_price,
        predicted_price: data.predicted_price,
        price_change: data.price_change,
        rmse: data.metrics.rmse,
        mae: data.metrics.mae,
        r2: data.metrics.r2,
        recommendation: data.recommendation,
        confidence: data.confidence,
        risk: data.risk,
      };

      onAddPrediction(prediction);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses prediksi";
      setError(errorMessage);
      setRecommendationNote(`Error: ${errorMessage}. Pastikan Flask server berjalan di ${API_BASE_URL}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const chartData = generateChartData();

  return (
    <div>
      {/* Header */}
      <div className="text-center py-8 mb-8">
        <h1 className="text-4xl mb-4 text-white uppercase tracking-[2px]">
          Prediksi Harga Cryptocurrency
        </h1>
        <div className="text-base text-white/90 py-2.5 px-6 inline-block bg-white/20 border-2 border-white/30 rounded-lg">
          Menggunakan Hybrid Deep Learning Convolutional LSTM
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="max-w-[900px] mx-auto mb-4 bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Selector Section */}
      <div className="max-w-[900px] mx-auto mb-8 bg-white/95 border-2 border-gray-200 rounded-xl p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <div className="text-[11px] uppercase tracking-wide mb-2.5 text-gray-500">
              Pilih Cryptocurrency
            </div>
            <select
              value={selectedCrypto}
              onChange={e => setSelectedCrypto(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-4 text-sm bg-white text-black w-full cursor-pointer focus:border-[#1e40af] focus:outline-none transition-colors"
            >
              {Object.entries(cryptoNames).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide mb-2.5 text-gray-500">
              Pilih Model (1-10)
            </div>
            <select
              value={selectedModel}
              onChange={e => handleModelChange(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-4 text-black text-sm bg-white w-full cursor-pointer focus:border-[#1e40af] focus:outline-none transition-colors"
            >
              {Object.entries(modelMetrics).map(([key, value]) => (
                <option key={key} value={key}>
                  Model {key} - {value.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handlePredict}
          disabled={isProcessing}
          className="bg-[#1e40af] hover:bg-[#1e3a8a] text-white py-4 px-8 rounded-lg w-full uppercase tracking-[2px] cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {isProcessing ? "Memproses..." : "Prediksi Harga"}
        </button>
      </div>

      {/* Price Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8 max-w-[1200px] mx-auto">
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Harga Saat Ini
          </div>
          <div className="text-[28px] text-gray-900">
            $
            {currentPrice.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </div>
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Harga Prediksi Esok Hari
          </div>
          <div className="text-[28px] text-gray-900">
            $
            {predictedPrice.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </div>
      </div>

      {/* Metrics */}
      {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8 max-w-[1200px] mx-auto">
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">RMSE</div>
          <div className="text-[28px] text-gray-900">{metrics.rmse.toFixed(4)}</div>
          <div className="text-[10px] text-gray-500 mt-1.5">Root Mean Square Error</div>
        </div>
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">MAE</div>
          <div className="text-[28px] text-gray-900">{metrics.mae.toFixed(4)}</div>
          <div className="text-[10px] text-gray-500 mt-1.5">Mean Absolute Error</div>
        </div>
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">R² Score</div>
          <div className="text-[28px] text-gray-900">{metrics.r2.toFixed(4)}</div>
          <div className="text-[10px] text-gray-500 mt-1.5">Coefficient of Determination</div>
        </div>
      </div> */}

      {/* Performance Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8 max-w-[1200px] mx-auto">
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Response Time
          </div>
          <div className="text-[28px] text-gray-900">
            {responseTime > 0 ? `${responseTime.toFixed(0)} ms` : "-"}
          </div>
          <div className="text-[10px] text-gray-500 mt-1.5">
            Total API Latency
          </div>
        </div>
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 min-h-[120px] shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Inference Time
          </div>
          <div className="text-[28px] text-gray-900">
            {inferenceTime > 0 ? `${inferenceTime.toFixed(2)} ms` : "-"}
          </div>
          <div className="text-[10px] text-gray-500 mt-1.5">
            Model Prediction Speed
          </div>
        </div>
      </div>

      {/* Recommendation */}
      <div className="max-w-[900px] mx-auto mb-8 bg-white/95 border-2 border-gray-200 rounded-xl p-8 text-center shadow-sm">
        <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
          Rekomendasi Trading
        </div>
        <div
          className={`py-4 px-10 text-2xl inline-block my-5 rounded-lg ${
            recommendation === "BUY" 
              ? "bg-[#059669] text-white" 
              : recommendation === "SELL" 
                ? "bg-[#dc2626] text-white"
                : "bg-[#f59e0b] text-white"
          }`}
        >
          {recommendation}
        </div>
        <div>
          <div className="flex justify-between py-3 border-b border-gray-200 text-sm">
            <span className="text-gray-900">Perubahan Prediksi:</span>
            <span style={{ color: priceChange >= 0 ? "#059669" : "#dc2626" }}>
              <strong>
                {priceChange >= 0 ? "+" : ""}
                {priceChange.toFixed(2)}%
              </strong>
            </span>
          </div>
          {/* <div className="flex justify-between py-3 border-b border-gray-200 text-sm">
            <span className="text-gray-900">Confidence:</span>
            <span className="text-gray-700">
              <strong>{confidence.toFixed(1)}%</strong>
            </span>
          </div> */}
          {/* <div className="flex justify-between py-3 border-b border-gray-200 text-sm">
            <span className="text-gray-900">Risk Level:</span>
            <span className={`font-bold ${
              risk === "Low" ? "text-green-600" : risk === "Medium" ? "text-yellow-600" : "text-red-600"
            }`}>
              {risk}
            </span>
          </div> */}
        </div>
        {/* <div className="mt-5 p-5 border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg text-left text-[13px] text-gray-600">
          <strong>Catatan:</strong> {recommendationNote}
        </div> */}
      </div>

      {/* Chart Section */}
      {/* <div className="text-center text-2xl text-white mb-8 py-4 uppercase tracking-[3px]">
        Visualisasi Prediksi
      </div>

      <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-8 mb-8 shadow-sm">
        <div className="mb-5">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
              <XAxis dataKey="day" stroke="#333" />
              <YAxis stroke="#333" />
              <Tooltip
                contentStyle={{
                  border: "2px solid #e5e7eb",
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  fontFamily: "Courier New, monospace",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#1e40af"
                strokeWidth={3}
                name="Harga Aktual"
                dot={{ fill: "#1e40af", r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="prediction"
                stroke="#059669"
                strokeWidth={3}
                strokeDasharray="10 5"
                name="Prediksi"
                dot={{ fill: "#fff", stroke: "#059669", strokeWidth: 2, r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div> */}

      {/* Architecture Section */}
      {/* <div className="text-center text-2xl text-white mb-8 py-4 uppercase tracking-[3px]">
        Arsitektur Model
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-[1200px] mx-auto">
        <div className="bg-white/95 border-2 border-gray-200 border-l-[6px] border-l-[#1e40af] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg mb-4 uppercase tracking-wide text-gray-900">
            Convolutional Layer
          </h3>
          <ul className="list-none p-0">
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Ekstraksi fitur dari data time series
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Filter konvolusi 1D untuk pola harga
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Deteksi tren jangka pendek
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Pooling untuk reduksi dimensi
            </li>
          </ul>
        </div>

        <div className="bg-white/95 border-2 border-gray-200 border-l-[6px] border-l-[#1e40af] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg mb-4 uppercase tracking-wide text-gray-900">LSTM Layer</h3>
          <ul className="list-none p-0">
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Memori jangka panjang untuk tren
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Analisis sekuensial data historis
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Pembelajaran pola temporal
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Gate mechanism untuk seleksi informasi
            </li>
          </ul>
        </div>

        <div className="bg-white/95 border-2 border-gray-200 border-l-[6px] border-l-[#1e40af] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg mb-4 uppercase tracking-wide text-gray-900">Input Features</h3>
          <ul className="list-none p-0">
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Harga historis (OHLCV)
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Volume transaksi
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Indikator teknikal (RSI, MACD)
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Moving averages
            </li>
          </ul>
        </div>

        <div className="bg-white/95 border-2 border-gray-200 border-l-[6px] border-l-[#1e40af] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg mb-4 uppercase tracking-wide text-gray-900">Hyperparameters</h3>
          <ul className="list-none p-0">
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Learning rate: 0.001
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Batch size: 32
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Epochs: 100
            </li>
            <li className="py-2 border-b border-gray-200 text-[13px] text-gray-600 before:content-['▪_'] before:text-[#1e40af] before:font-bold">
              Optimizer: Adam
            </li>
          </ul>
        </div>
      </div> */}
    </div>
  );
}
