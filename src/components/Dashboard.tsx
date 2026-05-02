import { useState, useEffect } from "react";
import { getStats, getUsers } from "../services/api";

interface Stats {
  total_users: number;
  total_messages: number;
  pending_reminders: number;
}

interface User {
  id: number;
  phone: string;
  name: string | null;
  messages: number;
  created_at: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ total_users: 0, total_messages: 0, pending_reminders: 0 });
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, usersData] = await Promise.all([getStats(), getUsers()]);
      setStats(statsData);
      setUsers(usersData);
    } catch {
      setError("Failed to load data. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const statCards = [
    {
      label: "Total Users",
      value: stats.total_users,
      icon: "👥",
      border: "border-blue-500",
      bg: "bg-blue-50",
      text: "text-blue-700",
    },
    {
      label: "Total Messages",
      value: stats.total_messages,
      icon: "💬",
      border: "border-green-500",
      bg: "bg-green-50",
      text: "text-green-700",
    },
    {
      label: "Pending Reminders",
      value: stats.pending_reminders,
      icon: "⏰",
      border: "border-orange-500",
      bg: "bg-orange-50",
      text: "text-orange-700",
    },
    {
      label: "AI Status",
      value: "Active",
      icon: "🤖",
      border: "border-purple-500",
      bg: "bg-purple-50",
      text: "text-purple-700",
    },
  ];

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">📊 Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome to ChatMate AI Admin Panel</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
            <span>Loading dashboard...</span>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 flex items-center justify-between mb-6">
            <span>⚠️ {error}</span>
            <button
              onClick={loadData}
              className="bg-red-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <>
            {/* Stats Grid — 4 cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              {statCards.map((card) => (
                <div
                  key={card.label}
                  className={`bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border-l-4 ${card.border} flex items-center gap-4`}
                >
                  <div className={`text-4xl w-14 h-14 flex items-center justify-center rounded-full ${card.bg}`}>
                    {card.icon}
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${card.text}`}>{card.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5 font-medium uppercase tracking-wide">{card.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Users Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800">🔥 Recent Users</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Messages</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-gray-400 py-10">
                          No users yet. Start sharing your WhatsApp bot!
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-3 text-sm font-mono text-gray-700 bg-gray-50">
                            <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">+{user.phone}</span>
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-700">
                            {user.name || <span className="text-gray-400 italic">—</span>}
                          </td>
                          <td className="px-6 py-3">
                            <span className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                              {user.messages}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString("en-US", {
                              month: "short", day: "numeric", year: "numeric",
                            })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {users.length > 0 && (
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
                  <span className="text-xs text-gray-400">{users.length} total users</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
