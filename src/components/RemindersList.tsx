import { useState, useEffect } from "react";
import { getReminders } from "../services/api";

interface Reminder {
  id: number;
  user_id: number;
  text: string;
  time: string;
  status: "pending" | "sent";
}

export default function RemindersList() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReminders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getReminders();
      setReminders(data);
    } catch {
      setError("Failed to load reminders. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReminders();
  }, []);

  const pendingCount = reminders.filter((r) => r.status === "pending").length;
  const sentCount = reminders.filter((r) => r.status === "sent").length;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">⏰ Reminders</h1>
          <p className="text-gray-500 mt-1">All scheduled reminders</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
            <span>Loading reminders...</span>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 flex items-center justify-between mb-6">
            <span>⚠️ {error}</span>
            <button
              onClick={loadReminders}
              className="bg-red-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && !error && (
          <>
            {/* Stats Bar — Pending / Sent pills */}
            <div className="flex gap-4 mb-6">
              <div className="bg-white rounded-xl shadow-sm px-5 py-4 flex items-center gap-3 border-l-4 border-orange-400">
                <span className="text-2xl font-bold text-gray-800">{pendingCount}</span>
                <span className="text-sm text-gray-500 font-medium">Pending</span>
              </div>
              <div className="bg-white rounded-xl shadow-sm px-5 py-4 flex items-center gap-3 border-l-4 border-green-400">
                <span className="text-2xl font-bold text-gray-800">{sentCount}</span>
                <span className="text-sm text-gray-500 font-medium">Sent</span>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">#</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User ID</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Reminder</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Scheduled Time</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reminders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-gray-400 py-12">
                          No reminders yet. Users can set reminders via WhatsApp!
                        </td>
                      </tr>
                    ) : (
                      reminders.map((r, i) => (
                        <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500">{i + 1}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                              {r.user_id}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-800 max-w-xs truncate">
                            {r.text}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(r.time).toLocaleString("en-US", {
                              month: "short", day: "numeric", year: "numeric",
                              hour: "2-digit", minute: "2-digit",
                            })}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                                r.status === "pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {reminders.length > 0 && (
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex justify-between">
                  <span className="text-xs text-gray-400">{reminders.length} total reminders</span>
                  <span className="text-xs text-gray-400">{pendingCount} pending · {sentCount} sent</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
