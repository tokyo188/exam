import React, { useEffect, useState } from "react";
import axios from "axios";

// Default export React component. Uses Tailwind for styling.
// Make sure to set REACT_APP_API_URL (or use CRA proxy) in your client env.

const API_BASE = process.env.REACT_APP_API_URL || ""; // e.g. http://localhost:5000
const API = (path) => `${API_BASE}/api/tasks${path || ""}`;

export default function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state for creating new task
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(API(""));
      // Expecting an array of tasks
      setTasks(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return setError("Title is required");
    try {
      setError("");
      const payload = { title: title.trim(), description: description.trim() };
      const res = await axios.post(API(""), payload);
      // Add created task to state so UI updates immediately
      setTasks((prev) => [res.data, ...prev]);
      setTitle("");
      setDescription("");
    } catch (err) {
      console.error(err);
      setError("Failed to create task");
    }
  }

  function startEdit(task) {
    setEditingId(task._id || task.id);
    setEditTitle(task.title || "");
    setEditDescription(task.description || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
  }

  async function handleUpdate(e) {
    e.preventDefault();
    if (!editingId) return;
    try {
      setError("");
      const payload = { title: editTitle.trim(), description: editDescription.trim() };
      const res = await axios.put(API(`/${editingId}`), payload);
      // Replace task in state
      setTasks((prev) => prev.map((t) => (t._id === editingId || t.id === editingId ? res.data : t)));
      cancelEdit();
    } catch (err) {
      console.error(err);
      setError("Failed to update task");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;
    try {
      await axios.delete(API(`/${id}`));
      setTasks((prev) => prev.filter((t) => (t._id || t.id) !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete task");
    }
  }

  async function toggleComplete(task) {
    const id = task._id || task.id;
    // optimistic update
    setTasks((prev) => prev.map((t) => ((t._id || t.id) === id ? { ...t, completed: !t.completed } : t)));
    try {
      // Assuming backend supports PUT /:id with { completed: true/false }
      await axios.put(API(`/${id}`), { completed: !task.completed });
    } catch (err) {
      // rollback on error
      console.error(err);
      setTasks((prev) => prev.map((t) => ((t._id || t.id) === id ? { ...t, completed: task.completed } : t)));
      setError("Failed to update status");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Task Manager</h1>

        {/* Create form */}
        <form onSubmit={handleCreate} className="bg-white p-4 rounded shadow mb-6">
          <h2 className="font-semibold mb-2">Add new task</h2>
          {error && <div className="text-red-600 mb-2">{error}</div>}
          <div className="mb-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="Title (required)"
            />
          </div>
          <div className="mb-2">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="Description (optional)"
              rows={2}
            />
          </div>
          <div className="flex gap-2">
            <button className="bg-blue-600 text-white px-4 py-2 rounded">Add Task</button>
            <button
              type="button"
              onClick={() => {
                setTitle("");
                setDescription("");
                setError("");
              }}
              className="px-4 py-2 border rounded"
            >
              Clear
            </button>
            <button type="button" onClick={loadTasks} className="px-4 py-2 border rounded">
              Refresh
            </button>
          </div>
        </form>

        {/* Edit form (inline) */}
        {editingId && (
          <form onSubmit={handleUpdate} className="bg-yellow-50 p-4 rounded shadow mb-6">
            <h2 className="font-semibold mb-2">Editing task</h2>
            <div className="mb-2">
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full border rounded px-3 py-2" />
            </div>
            <div className="mb-2">
              <textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="flex gap-2">
              <button className="bg-green-600 text-white px-4 py-2 rounded">Save</button>
              <button type="button" onClick={cancelEdit} className="px-4 py-2 border rounded">
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Tasks list */}
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left p-2">Title</th>
                <th className="text-left p-2 hidden md:table-cell">Description</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center">
                    Loading...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center">
                    No tasks yet
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const id = task._id || task.id;
                  return (
                    <tr key={id} className="border-t">
                      <td className="p-2">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={!!task.completed}
                            onChange={() => toggleComplete(task)}
                          />
                          <div>
                            <div className={`font-medium ${task.completed ? "line-through text-gray-500" : ""}`}>{task.title}</div>
                            <div className="text-xs text-gray-500 md:hidden">{task.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-2 hidden md:table-cell">{task.description}</td>
                      <td className="p-2 text-center">{task.completed ? "Done" : "Pending"}</td>
                      <td className="p-2 text-center">
                        <div className="flex gap-2 justify-center">
                          <button onClick={() => startEdit(task)} className="px-2 py-1 border rounded text-sm">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(id)} className="px-2 py-1 border rounded text-sm text-red-600">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-sm text-gray-500">Tip: Click the checkbox to toggle completed (optimistic update).</div>
      </div>
    </div>
  );
}
