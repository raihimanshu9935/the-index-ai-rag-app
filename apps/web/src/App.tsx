import {
  Routes,
  Route,
  Link,
} from "react-router-dom";

import {
  Home,
  MessageSquare,
  Upload,
  Plus,
} from "lucide-react";

import { useEffect, useState } from "react";

function Dashboard() {
  const [indexes, setIndexes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIndexes = async () => {
    try {
      const res = await fetch(
        "http://localhost:3000/api/v1/index"
      );

      const data = await res.json();

      console.log(data);

      setIndexes(data.indexes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIndexes();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-bold">
          Your Indexes
        </h2>
      </div>

      {loading ? (
        <p className="mt-10 text-zinc-400">
          Loading indexes...
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          {indexes.length > 0 ? (
            indexes.map((index: any) => (
              <div
                key={index.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6"
              >
                <h3 className="text-2xl font-semibold">
                  {index.name || "Untitled Index"}
                </h3>

                <p className="text-zinc-400 mt-2">
                  ID: {index.id}
                </p>
              </div>
            ))
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-2xl font-semibold">
                No indexes found
              </h3>

              <p className="text-zinc-400 mt-2">
                Create your first knowledge base
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CreateIndex() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name) {
      alert("Please enter index name");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:3000/api/v1/index",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
          }),
        }
      );

      const data = await res.json();

      console.log(data);

      alert("Index created successfully!");

      setName("");
    } catch (err) {
      console.error(err);
      alert("Failed to create index");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold">Create Index</h1>

      <div className="mt-8 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 max-w-xl">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter index name"
          className="w-full bg-black border border-zinc-700 rounded-xl p-4 outline-none text-white"
        />

        <button
          onClick={handleCreate}
          disabled={loading}
          className="mt-4 bg-white text-black px-5 py-3 rounded-xl font-semibold"
        >
          {loading ? "Creating..." : "Create"}
        </button>
      </div>
    </div>
  );
}
function UploadPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [indexes, setIndexes] = useState<any[]>([]);
  const [selectedIndex, setSelectedIndex] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/api/v1/index")
      .then(res => res.json())
      .then(data => {
        setIndexes(data.indexes || []);
        if (data.indexes && data.indexes.length > 0) setSelectedIndex(data.indexes[0].id);
      })
      .catch(console.error);
  }, []);

  const handleUpload = async () => {
    if (!url) {
      alert("Please enter URL");
      return;
    }
    if (!selectedIndex) {
      alert("Please create or select an index first");
      return;
    }

    try {
      setLoading(true);
      setSuccess("");
      setErrorMsg("");

      const res = await fetch(
        `http://localhost:3000/api/v1/index_card/${selectedIndex}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: "url",
            source: url,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Upload failed");
      }

      console.log(data);

      setSuccess("URL submitted successfully!");
      setUrl("");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl font-bold">
        Upload Knowledge Source
      </h1>

      <p className="text-zinc-400 mt-3">
        Add URLs, PDFs and external content to your AI index.
      </p>

      <div className="mt-10 bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
        {indexes.length === 0 ? (
          <div className="text-center py-10">
            <h3 className="text-2xl font-semibold mb-2">No indexes found</h3>
            <p className="text-zinc-400 mb-6">You need an index before you can upload documents.</p>
            <Link to="/create" className="bg-white text-black px-6 py-3 rounded-xl font-semibold inline-block">
              Create New Index
            </Link>
          </div>
        ) : (
          <>
            <label className="block text-sm text-zinc-400 mb-3 mt-4">
              Select Index
            </label>
            <select
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(e.target.value)}
              className="w-full bg-black border border-zinc-700 rounded-xl p-4 outline-none text-white mb-4"
            >
              {indexes.map((idx) => (
                <option key={idx.id} value={idx.id}>
                  {idx.title || idx.name || idx.id}
                </option>
              ))}
            </select>

            <label className="block text-sm text-zinc-400 mb-3">
              Website URL
            </label>

            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full bg-black border border-zinc-700 rounded-xl p-4 outline-none text-white"
            />

            <button
              onClick={handleUpload}
              disabled={loading}
              className="mt-6 bg-white text-black px-6 py-3 rounded-xl font-semibold"
            >
              {loading ? "Uploading..." : "Upload URL"}
            </button>

            {success && (
              <div className="mt-5 bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl">
                {success}
              </div>
            )}
            {errorMsg && (
              <div className="mt-5 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
                {errorMsg}
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-2xl font-semibold">
            PDF Uploads
          </h3>

          <p className="text-zinc-400 mt-3">
            Upload research papers, books and documents.
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-2xl font-semibold">
            AI Processing
          </h3>

          <p className="text-zinc-400 mt-3">
            Your backend worker automatically chunks and embeds content.
          </p>
        </div>
      </div>
    </div>
  );
}

function ChatPage() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<
    {
      role: string;
      content: string;
    }[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [indexes, setIndexes] = useState<any[]>([]);
  const [selectedIndex, setSelectedIndex] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/api/v1/index")
      .then(res => res.json())
      .then(data => {
        setIndexes(data.indexes || []);
        if (data.indexes && data.indexes.length > 0) setSelectedIndex(data.indexes[0].id);
      })
      .catch(console.error);
  }, []);

  const handleSend = async () => {
    if (!message) return;

    const userMessage = {
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);

    const currentMessage = message;

    setMessage("");

    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:3000/api/v1/chat/demo/message",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: currentMessage,
            indexId: selectedIndex,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to get AI response");
      }

      const aiMessage = {
        role: "assistant",
        content:
          data.message ||
          data.response ||
          "AI response received",
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error(err);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err.message || "Failed to get AI response",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl">
      <div>
        <h1 className="text-4xl font-bold">
          AI Chat
        </h1>

        <p className="text-zinc-400 mt-2">
          Ask questions to your knowledge base
        </p>
      </div>

      <div className="flex-1 mt-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 min-h-[500px] overflow-auto flex flex-col">
        {indexes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 flex-1">
            <h3 className="text-2xl font-semibold mb-2 text-white">No indexes found</h3>
            <p className="mb-6">Create an index and upload documents to start chatting.</p>
            <Link to="/create" className="bg-white text-black px-6 py-3 rounded-xl font-semibold inline-block">
              Create New Index
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <select
                value={selectedIndex}
                onChange={(e) => setSelectedIndex(e.target.value)}
                className="w-auto min-w-[200px] bg-black border border-zinc-700 rounded-xl p-2 outline-none text-white text-sm"
              >
                <option value="">Auto-select first index</option>
                {indexes.map((idx) => (
                  <option key={idx.id} value={idx.id}>
                    {idx.title || idx.name || idx.id}
                  </option>
                ))}
              </select>
            </div>
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-zinc-500 flex-1">
                Start a conversation with your AI assistant
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.role === "user"
                        ? "justify-end"
                        : "justify-start"
                      }`}
                  >
                    <div
                      className={`max-w-2xl p-4 rounded-2xl ${msg.role === "user"
                          ? "bg-white text-black"
                          : "bg-zinc-800 text-white"
                        }`}
                    >
                      <p className="text-sm mb-2 opacity-70">
                        {msg.role === "user"
                          ? "You"
                          : "AI Assistant"}
                      </p>

                      <p>{msg.content}</p>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-zinc-800 text-white p-4 rounded-2xl">
                      AI is thinking...
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-5 flex gap-3">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask anything..."
          disabled={indexes.length === 0}
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl p-4 outline-none text-white disabled:opacity-50"
        />

        <button
          onClick={handleSend}
          disabled={loading || indexes.length === 0}
          className="bg-white text-black px-6 rounded-xl font-semibold disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}

function Layout() {
  return (
    <div className="min-h-screen bg-black text-white flex">
      <aside className="w-72 bg-zinc-950 border-r border-zinc-800 p-6">
        <h1 className="text-3xl font-bold">The Index</h1>

        <p className="text-zinc-500 mt-2">
          AI RAG Platform
        </p>

        <div className="mt-10 space-y-4">
          <Link
            to="/"
            className="w-full flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 transition-all p-4 rounded-xl"
          >
            <Home size={20} />
            Dashboard
          </Link>

          <Link
            to="/create"
            className="w-full flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 transition-all p-4 rounded-xl"
          >
            <Plus size={20} />
            Create Index
          </Link>

          <Link
            to="/upload"
            className="w-full flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 transition-all p-4 rounded-xl"
          >
            <Upload size={20} />
            Upload Data
          </Link>

          <Link
            to="/chat"
            className="w-full flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 transition-all p-4 rounded-xl"
          >
            <MessageSquare size={20} />
            AI Chat
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-10 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreateIndex />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <Layout />;
}