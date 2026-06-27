import { useState } from "react";
import { Trash2, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import { Prediction } from "../page";

interface Props {
  predictions: Prediction[];
  onDeletePrediction: (id: string) => void;
}

export function AdminPanel({ predictions, onDeletePrediction }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      onDeletePrediction(id);
      setDeletingId(null);
    }, 300);
  };

  // Calculate statistics
  const totalPredictions = predictions.length;
  const buyCount = predictions.filter(p => p.recommendation === "BUY").length;
  const sellCount = predictions.filter(p => p.recommendation === "SELL").length;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="text-center py-8 mb-8">
        <h1 className="text-4xl text-white uppercase tracking-[2px]">
          Admin Panel - Riwayat Prediksi
        </h1>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 max-w-[1200px] mx-auto">
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-6 text-center transition-all hover:shadow-lg hover:-translate-y-0.5 shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Total Prediksi
          </div>
          <div className="text-5xl flex items-center justify-center gap-3 text-gray-900">
            <BarChart3 className="w-12 h-12 text-gray-700" />
            {totalPredictions}
          </div>
        </div>

        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-6 text-center transition-all hover:shadow-lg hover:-translate-y-0.5 shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Rekomendasi BUY
          </div>
          <div className="text-5xl flex items-center justify-center gap-3 text-green-600">
            <TrendingUp className="w-12 h-12" />
            {buyCount}
          </div>
        </div>

        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-6 text-center transition-all hover:shadow-lg hover:-translate-y-0.5 shadow-sm">
          <div className="text-[11px] text-gray-500 uppercase mb-2.5 tracking-wide">
            Rekomendasi SELL
          </div>
          <div className="text-5xl flex items-center justify-center gap-3 text-red-600">
            <TrendingDown className="w-12 h-12" />
            {sellCount}
          </div>
        </div>
      </div>

      {/* Limit Warning */}
      {totalPredictions >= 999 && (
        <div className="bg-white/95 border-2 border-gray-200 rounded-xl p-5 mb-5 text-sm text-gray-600 text-center shadow-sm">
          ⚠️ <strong>Peringatan:</strong> Anda telah mencapai batas maksimum 999 prediksi. Hapus
          beberapa data untuk menambah prediksi baru.
        </div>
      )}

      {/* Data Table */}
      <div className="overflow-x-auto">
        {predictions.length === 0 ? (
          <div className="bg-white/95 border-2 border-dashed border-gray-300 rounded-xl p-12 text-center shadow-sm">
            <svg
              className="w-24 h-24 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-gray-500 text-lg">
              Belum ada data prediksi. Lakukan prediksi di halaman utama untuk melihat riwayat
              disini.
            </p>
          </div>
        ) : (
          <div className="bg-white/95 border-2 border-gray-200 rounded-xl shadow-md overflow-hidden">
            <h2 className="text-2xl text-gray-900 p-8 pb-6">Riwayat Prediksi</h2>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Waktu
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Crypto
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Model
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Harga Saat Ini
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Harga Prediksi
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Perubahan
                  </th>
                  {/* <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    RMSE
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    MAE
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    R²
                  </th> */}
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Rekomendasi
                  </th>
                  <th className="p-3 bg-[#1e40af] text-white text-left uppercase text-xs tracking-wide">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {predictions.map(pred => (
                  <tr
                    key={pred.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      deletingId === pred.id ? "opacity-50" : ""
                    }`}
                  >
                    <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      {formatDate(pred.timestamp)}
                    </td>
                    <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      <strong>{pred.crypto}</strong>
                    </td>
                    <td className="p-3 text-xs text-gray-700 border-b border-gray-200">
                      Model {pred.model}
                    </td>
                    <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      ${pred.current_price.toFixed(2)}
                    </td>
                    <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      ${pred.predicted_price.toFixed(2)}
                    </td>
                    <td
                      className="p-3 text-xs border-b border-gray-200"
                      style={{ color: pred.price_change >= 0 ? "#059669" : "#dc2626" }}
                    >
                      <strong>
                        {pred.price_change >= 0 ? "+" : ""}
                        {pred.price_change.toFixed(2)}%
                      </strong>
                    </td>
                    {/* <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      {pred.rmse.toFixed(4)}
                    </td>
                    <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      {pred.mae.toFixed(4)}
                    </td>
                    <td className="p-3 text-xs text-gray-900 border-b border-gray-200">
                      {pred.r2.toFixed(4)}
                    </td> */}
                    <td className="p-3 text-xs border-b border-gray-200">
                      <span
                        className={`inline-block px-3 py-1 rounded-md text-white ${
                          pred.recommendation === "BUY"
                            ? "bg-[#059669]"
                            : pred.recommendation === "SELL"
                              ? "bg-[#dc2626]"
                              : "bg-gray-500"
                        }`}
                      >
                        {pred.recommendation}
                      </span>
                    </td>
                    <td className="p-3 text-xs border-b border-gray-200">
                      <button
                        onClick={() => handleDelete(pred.id)}
                        disabled={deletingId === pred.id}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-xs uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        {deletingId === pred.id ? "Menghapus..." : "Hapus"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Additional Stats Section */}
      {predictions.length > 0 && (
        <div className="mt-8 bg-white/95 border-2 border-gray-200 rounded-xl p-8 shadow-sm">
          <h2 className="text-xl uppercase tracking-wide mb-6 text-center text-gray-900">
            Statistik Detail
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Crypto Distribution */}
            <div>
              <h3 className="text-sm uppercase tracking-wide mb-4 border-b-2 border-[#1e40af] pb-2 text-gray-900">
                Distribusi Cryptocurrency
              </h3>
              <div className="space-y-2">
                {Array.from(new Set(predictions.map(p => p.crypto))).map(crypto => {
                  const count = predictions.filter(p => p.crypto === crypto).length;
                  const percentage = ((count / totalPredictions) * 100).toFixed(1);
                  return (
                    <div
                      key={crypto}
                      className="flex justify-between items-center border-b border-gray-200 pb-2"
                    >
                      <span className="text-sm text-gray-900">{crypto}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-4 border border-gray-300 bg-white rounded">
                          <div
                            className="h-full bg-[#1e40af] rounded"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-xs w-16 text-right text-gray-700">
                          {count} ({percentage}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Model Distribution */}
            <div>
              <h3 className="text-sm uppercase tracking-wide mb-4 border-b-2 border-[#1e40af] pb-2 text-gray-900">
                Distribusi Model
              </h3>
              <div className="space-y-2">
                {Array.from(new Set(predictions.map(p => p.model))).map(model => {
                  const count = predictions.filter(p => p.model === model).length;
                  const percentage = ((count / totalPredictions) * 100).toFixed(1);
                  return (
                    <div
                      key={model}
                      className="flex justify-between items-center border-b border-gray-200 pb-2"
                    >
                      <span className="text-sm text-gray-900">Model {model}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-4 border border-gray-300 bg-white rounded">
                          <div
                            className="h-full bg-[#1e40af] rounded"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-xs w-16 text-right text-gray-700">
                          {count} ({percentage}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Average Metrics */}
            <div>
              <h3 className="text-sm uppercase tracking-wide mb-4 border-b-2 border-[#1e40af] pb-2 text-gray-900">
                Rata-rata Metrics
              </h3>
              <div className="space-y-3">
                {/* <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-sm text-gray-900">RMSE</span>
                  <span className="text-sm text-gray-900">
                    {totalPredictions > 0
                      ? (
                          predictions.reduce((sum, p) => sum + p.rmse, 0) / totalPredictions
                        ).toFixed(4)
                      : "0.0000"}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-sm text-gray-900">MAE</span>
                  <span className="text-sm text-gray-900">
                    {totalPredictions > 0
                      ? (predictions.reduce((sum, p) => sum + p.mae, 0) / totalPredictions).toFixed(
                          4,
                        )
                      : "0.0000"}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-sm text-gray-900">R² Score</span>
                  <span className="text-sm text-gray-900">
                    {totalPredictions > 0
                      ? (predictions.reduce((sum, p) => sum + p.r2, 0) / totalPredictions).toFixed(
                          4,
                        )
                      : "0.0000"}
                  </span>
                </div> */}
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-sm text-gray-900">Avg Price Change</span>
                  <span
                    className="text-sm"
                    style={{
                      color:
                        totalPredictions > 0 &&
                        predictions.reduce((sum, p) => sum + p.price_change, 0) /
                          totalPredictions >=
                          0
                          ? "#059669"
                          : "#dc2626",
                    }}
                  >
                    {totalPredictions > 0
                      ? `${(predictions.reduce((sum, p) => sum + p.price_change, 0) / totalPredictions).toFixed(2)}%`
                      : "0.00%"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
