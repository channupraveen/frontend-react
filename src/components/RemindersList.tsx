import { useState, useEffect } from "react";
import { getReminders } from "../services/api";

export default function RemindersList() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        setLoading(true);
        const data = await getReminders();
        setReminders(data);
      } catch (err) {
        setError("Failed to load reminders");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReminders();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Reminders</h1>

      {reminders.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
          No reminders found
        </div>
      ) : (
        <div className="grid gap-4">
          {reminders.map((reminder: any) => (
            <div key={reminder.id} className="bg-white p-6 rounded-lg shadow flex items-center justify-between">
              <div>
                <p className="text-gray-800 font-medium">{reminder.text}</p>
                <p className="text-gray-500 text-sm mt-1">
                  User ID: {reminder.user_id} &bull; {new Date(reminder.time).toLocaleString()}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  reminder.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : reminder.status === "sent"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {reminder.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
