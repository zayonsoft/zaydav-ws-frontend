"use client";
import { useEffect, useRef, useState } from "react";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "ws://localhost:3500";

export default function Chat() {
  type message = {
    text: string;
    time: string;
    senderId: string;
  };
  type SocketResponseType = {
    type: string;
    message: string;
    clientId: string | null;
    socketId: string | null;
  };
  const [connected, setConnected] = useState<boolean>(false);
  const [currentClientId, setCurrentClientId] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const [messages, setMessages] = useState<message[]>([]);
  const [draft, setDraft] = useState("");
  const [socketTrigger, setSocketTrigger] = useState<boolean>(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // const createdSocket = new WebSocket("wss://david-websocket-code.onrender.com");
    const createdSocket = new WebSocket(SOCKET_URL);

    createdSocket.onopen = () => {
      console.log("Connected to WebSocket");
      setConnected(true);
      setSocket(createdSocket);
    };

    // When it connects a clientId is sent but for messages socketId is used
    createdSocket.onmessage = (event) => {
      console.log(event.data);
      const responseReceived: SocketResponseType = JSON.parse(event.data);
      const { clientId, message, socketId } = responseReceived;
      const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      //   Our current
      if (clientId) {
        setCurrentClientId(clientId);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            senderId: socketId ?? "unknown",
            text: message,
            time: time,
          },
        ]);
      }
      console.log("Message from server:", event.data);
    };

    createdSocket.onclose = () => {
      console.log("WebSocket disconnected");
      setSocket(null);
      setConnected(false);
    };

    createdSocket.onerror = (error) => {
      console.log("WebSocket error:", error);
    };

    return () => {
      createdSocket.close();
      setSocket(null);
      setConnected(false);
    };
  }, [socketTrigger]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  function toggleConnection() {
    if (!connected) {
      setSocketTrigger((c) => !c);
    } else {
      if (socket) {
        socket.close();
      }
    }
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text || !connected || !socket) return;

    socket.send(JSON.stringify({ message: text, type: "FRONTEND_MESSAGE" }));

    setDraft("");
  }

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex items-center justify-center h-screen bg-slate-100 dark:bg-slate-950 p-4 transition-colors">
        <div className="w-full max-w-md h-full bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden transition-colors">
          {/* Header: connection status */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  connected
                    ? "bg-emerald-500"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {connected ? "Connected" : "Not Connected"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleConnection()}
                className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                  connected
                    ? "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {connected ? "Disconnect" : "Connect"}
              </button>

              {/* Dark mode toggle */}
              <button
                onClick={() => setDark((d) => !d)}
                aria-label="Toggle dark mode"
                className="h-8 w-8 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              >
                {dark ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path
                      strokeLinecap="round"
                      d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
                    />
                  </svg>
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50 dark:bg-slate-950 transition-colors"
          >
            {messages.map((m, index) => (
              <div
                key={index}
                className={`flex ${m.senderId == currentClientId ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] flex flex-col ${m.senderId === currentClientId ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`px-3.5 py-2 text-sm leading-relaxed rounded-2xl ${
                      m.senderId === currentClientId
                        ? "bg-indigo-600 text-white rounded-br-sm"
                        : "bg-white text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 px-1">
                    {m.time}
                  </span>
                </div>
              </div>
            ))}

            {!connected && (
              <div className="text-center text-xs text-slate-400 dark:text-slate-500 pt-2">
                You&apos;re not connected — sending is disabled.
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-3 flex items-end gap-2 transition-colors">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              disabled={!connected}
              placeholder={
                connected ? "Type a message…" : "Connect to start chatting"
              }
              rows={1}
              className="flex-1 resize-none max-h-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-900 focus:border-indigo-400 disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:cursor-not-allowed transition-colors"
            />
            <button
              onClick={sendMessage}
              disabled={!connected || !draft.trim()}
              className="h-10 w-10 shrink-0 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed transition-colors"
              aria-label="Send message"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M22 2 11 13"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 2 15 22 11 13 2 9 22 2Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
