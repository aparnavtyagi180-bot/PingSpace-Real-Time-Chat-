import { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { apiRequest, SOCKET_URL } from "../api.js";

function initials(name = "?") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function formatTime(dateValue) {
  return new Date(dateValue).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function sameDay(dateA, dateB) {
  const first = new Date(dateA);
  const second = new Date(dateB);
  return first.toDateString() === second.toDateString();
}

function dayLabel(dateValue) {
  const date = new Date(dateValue);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });
}

export default function ChatScreen({ user, token, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [draft, setDraft] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const myId = String(user._id);

  const onlineCount = onlineUserIds.length;
  const sortedMembers = useMemo(() => [...members].sort((a, b) => {
    if (String(a._id) === myId) return -1;
    if (String(b._id) === myId) return 1;
    return a.name.localeCompare(b.name);
  }), [members, myId]);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [messageData, memberData] = await Promise.all([
          apiRequest("/messages?limit=60", { token }),
          apiRequest("/users", { token })
        ]);
        if (active) {
          setMessages(messageData.messages || []);
          setMembers(memberData.users || []);
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();

    const socket = io(SOCKET_URL, { auth: { token }, reconnection: true });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setError("");
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", (socketError) => {
      setConnected(false);
      setError(socketError.message || "Live connection could not be established.");
    });
    socket.on("chat:new", (incomingMessage) => {
      setMessages((current) => {
        const alreadyAdded = current.some((message) => String(message._id) === String(incomingMessage._id));
        return alreadyAdded ? current : [...current, incomingMessage];
      });
    });
    socket.on("presence:update", ({ onlineUserIds: ids = [] } = {}) => setOnlineUserIds(ids.map(String)));

    return () => {
      active = false;
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    const socket = socketRef.current;
    if (!text || !socket?.connected || sending) return;

    setSending(true);
    socket.emit("chat:send", { text }, (result) => {
      setSending(false);
      if (result?.ok) {
        setDraft("");
        setError("");
      } else {
        setError(result?.message || "Message could not be sent.");
      }
    });
  }

  function handleDraftKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <main className="chat-page">
      <div className="chat-window">
        <aside className="chat-sidebar">
          <div className="sidebar-brand-row">
            <div className="brand-lockup"><span className="brand-mark">p</span><span className="brand-name">PingSpace</span></div>
            <span className="sidebar-menu-dot">•••</span>
          </div>

          <div className="sidebar-section-label">YOUR SPACE</div>
          <button className="room-card active-room" type="button">
            <span className="room-icon">#</span>
            <span className="room-copy"><strong>Everyone</strong><small>Community chat</small></span>
            <span className="room-chevron">›</span>
          </button>

          <div className="members-heading">
            <span className="sidebar-section-label">MEMBERS</span>
            <span className="member-count">{members.length}</span>
          </div>
          <div className="member-list">
            {sortedMembers.map((member) => {
              const memberId = String(member._id);
              const isOnline = onlineUserIds.includes(memberId);
              return (
                <div className="member-row" key={memberId}>
                  <span className="avatar member-avatar">{initials(member.name)}</span>
                  <span className="member-name">{member.name}{memberId === myId ? <small> (you)</small> : null}</span>
                  <span className={`presence-dot ${isOnline ? "online" : "offline"}`} title={isOnline ? "Online" : "Offline"} />
                </div>
              );
            })}
            {!members.length && !loading && <p className="empty-members">No members yet.</p>}
          </div>

          <div className="sidebar-profile">
            <span className="avatar profile-avatar">{initials(user.name)}</span>
            <span className="profile-copy"><strong>{user.name}</strong><small>Signed in</small></span>
            <button className="logout-button" type="button" onClick={onLogout} title="Sign out" aria-label="Sign out">↗</button>
          </div>
        </aside>

        <section className="chat-main">
          <header className="chat-header">
            <div className="chat-title-wrap">
              <div className="chat-room-icon">#</div>
              <div><h1>Everyone</h1><p>A shared room for the whole community</p></div>
            </div>
            <div className="header-status">
              <span className={`connection-indicator ${connected ? "connected" : "disconnected"}`} />
              <span>{connected ? "Live connection" : "Connecting..."}</span>
              <span className="header-divider" />
              <span className="online-people">{onlineCount} online</span>
            </div>
          </header>

          <div className="conversation-area">
            <div className="conversation-welcome">
              <div className="welcome-symbol">✳</div>
              <h2>Welcome to Everyone</h2>
              <p>This is the beginning of your shared conversation. Say hello!</p>
              <span className="welcome-rule" />
            </div>

            {error && <div className="chat-notice" role="status">{error}</div>}
            {loading ? (
              <div className="messages-loading"><span className="loader-orbit small" />Loading messages...</div>
            ) : (
              <div className="message-list">
                {messages.map((message, index) => {
                  const sender = message.sender || {};
                  const senderId = String(sender._id || "");
                  const isOwn = senderId === myId;
                  const previous = messages[index - 1];
                  const showDay = !previous || !sameDay(previous.createdAt, message.createdAt);
                  return (
                    <div key={message._id}>
                      {showDay && <div className="date-divider"><span>{dayLabel(message.createdAt)}</span></div>}
                      <article className={`message-row ${isOwn ? "own-message" : ""}`}>
                        {!isOwn && <span className="avatar message-avatar">{initials(sender.name)}</span>}
                        <div className="message-content">
                          <div className="message-meta">
                            <strong>{isOwn ? "You" : (sender.name || "Member")}</strong>
                            <time>{formatTime(message.createdAt)}</time>
                          </div>
                          <div className="message-bubble">{message.text}</div>
                        </div>
                        {isOwn && <span className="avatar message-avatar own-avatar">{initials(user.name)}</span>}
                      </article>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
                {!messages.length && <p className="no-messages">No messages yet. Start the conversation below.</p>}
              </div>
            )}
          </div>

          <form className="composer" onSubmit={sendMessage}>
            <div className="composer-box">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleDraftKeyDown}
                placeholder={connected ? "Write a message..." : "Connecting to chat..."}
                maxLength={1000}
                rows={1}
                aria-label="Write a message"
                disabled={!connected}
              />
              <div className="composer-actions">
                <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
                <span className="character-count">{draft.length}/1000</span>
                <button className="send-button" type="submit" disabled={!connected || !draft.trim() || sending} aria-label="Send message">
                  {sending ? "…" : "↑"}
                </button>
              </div>
            </div>
            <p className="composer-footer">Keep it kind. Everyone in this room can read your messages.</p>
          </form>
        </section>
      </div>
    </main>
  );
}
