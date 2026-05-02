import { useState, useEffect, useRef } from "react";
import { getUsers, getConversations } from "../services/api";

interface User {
  id: number;
  phone: string;
  name: string | null;
  messages: number;
  created_at: string;
}

interface Conversation {
  message: string;
  response: string;
  timestamp: string;
}

export default function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Chat panel state
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConvos, setLoadingConvos] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUsers();
      setUsers(data);
    } catch {
      setError("Failed to load users. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Auto-scroll chat to bottom when conversations load
  useEffect(() => {
    if (!loadingConvos && conversations.length > 0) {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversations, loadingConvos]);

  const loadConversations = async (user: User) => {
    setSelectedUser(user);
    setLoadingConvos(true);
    setConversations([]);
    try {
      const data = await getConversations(user.id);
      setConversations(data);
    } catch {
      setConversations([]);
    } finally {
      setLoadingConvos(false);
    }
  };

  const closeConversations = () => {
    setSelectedUser(null);
    setConversations([]);
  };

  const maxMessages = Math.max(...users.map((u) => u.messages || 0), 1);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">👥 Users</h1>
          <p className="text-gray-500 mt-1">All registered WhatsApp users</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
            <span>Loading users...</span>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 flex items-center justify-between mb-6">
            <span>⚠️ {error}</span>
            <button
              onClick={fetchUsers}
              className="bg-red-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Users Table */}
        {!loading && (
          <div className="bg-white rounded-xl shadow overflow-hidden mb-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">#</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone Number</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Messages</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-gray-400 py-12">No users yet.</td>
                    </tr>
                  ) : (
                    users.map((user, i) => {
                      const pct = Math.round(((user.messages || 0) / maxMessages) * 100);
                      const isSelected = selectedUser?.id === user.id;
                      return (
                        <tr
                          key={user.id}
                          className={`transition-colors ${isSelected ? "bg-blue-50" : "hover:bg-gray-50"}`}
                        >
                          {/* # */}
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                              {i + 1}
                            </span>
                          </td>

                          {/* Phone */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.26.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z" />
                                </svg>
                              </div>
                              <span className="text-sm font-mono text-gray-800 bg-gray-100 px-2 py-0.5 rounded">
                                +{user.phone}
                              </span>
                            </div>
                          </td>

                          {/* Name */}
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {user.name || <span className="text-gray-400 italic">Unknown</span>}
                          </td>

                          {/* Messages bar */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-gray-800 w-6 text-right">
                                {user.messages || 0}
                              </span>
                              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden" style={{ minWidth: "80px" }}>
                                <div
                                  className="h-2 rounded-full bg-blue-500 transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Joined */}
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString("en-US", {
                              year: "numeric", month: "short", day: "numeric",
                            })}
                          </td>

                          {/* Action */}
                          <td className="px-6 py-4">
                            <button
                              onClick={() => isSelected ? closeConversations() : loadConversations(user)}
                              disabled={loadingConvos && !isSelected}
                              className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                                isSelected
                                  ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                  : "bg-blue-600 text-white hover:bg-blue-700"
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              {loadingConvos && isSelected
                                ? "Loading..."
                                : isSelected
                                ? "Close Chats"
                                : "View Chats"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table footer */}
            <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-500">{users.length} user{users.length !== 1 ? "s" : ""} total</span>
              <span className="text-xs text-gray-500">
                {users.reduce((sum, u) => sum + (u.messages || 0), 0)} total messages
              </span>
            </div>
          </div>
        )}

        {/* ── Conversations Panel ── */}
        {selectedUser && (
          <div className="bg-white rounded-xl shadow overflow-hidden">

            {/* Panel header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.26.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-800">
                    💬 {selectedUser.name || "Unknown"}'s Conversations
                  </h2>
                  <p className="text-xs text-gray-400 font-mono">+{selectedUser.phone}</p>
                </div>
              </div>
              <button
                onClick={closeConversations}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
              >
                ✕
              </button>
            </div>

            {/* Loading convos */}
            {loadingConvos && (
              <div className="flex items-center gap-3 px-6 py-8 text-gray-500">
                <div className="w-5 h-5 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
                <span className="text-sm">Loading conversations...</span>
              </div>
            )}

            {/* Chat messages */}
            {!loadingConvos && (
              <div className="p-6 flex flex-col gap-5 max-h-[480px] overflow-y-auto">
                {conversations.length === 0 ? (
                  <div className="text-center text-gray-400 py-12">
                    <div className="text-4xl mb-3">💬</div>
                    <p>No conversations found for this user.</p>
                  </div>
                ) : (
                  conversations.map((c, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-xl p-4 flex flex-col gap-3">

                      {/* User bubble */}
                      <div className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                          </svg>
                        </div>
                        <div className="flex-1">
                          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">User</span>
                          <p className="text-sm text-gray-800 mt-1 leading-relaxed">{c.message}</p>
                        </div>
                      </div>

                      {/* AI bubble */}
                      <div className="flex items-start gap-3 pl-2">
                        <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">AI</span>
                          <p className="text-sm text-gray-700 mt-1 leading-relaxed">{c.response}</p>
                        </div>
                      </div>

                      {/* Timestamp */}
                      <div className="text-right">
                        <span className="text-xs text-gray-400">
                          {new Date(c.timestamp).toLocaleString("en-US", {
                            month: "short", day: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                <div ref={chatBottomRef} />
              </div>
            )}

            {/* Count footer */}
            {!loadingConvos && conversations.length > 0 && (
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
                <span className="text-xs text-gray-500">
                  {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
                </span>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
