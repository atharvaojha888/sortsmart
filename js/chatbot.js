
/* =========================================================
   SORTSMART AI — PROFESSIONAL CHATBOT
   Persistent History + Ollama AI + Reliable Controls
========================================================= */

(() => {
  "use strict";

  const API = "http://localhost:3000";
  const STORAGE_KEY = "sortsmart-simple-conversation";

  const launcher = document.getElementById("chatbot-launcher");
  const chatWindow = document.getElementById("chatbot-window");
  const closeButton = document.getElementById("chatbot-close");

  const input = document.getElementById("chatbot-input");
  const sendButton = document.getElementById("chatbot-send");

  const header = chatWindow?.querySelector(".chatbot-header");
  const headerActions = chatWindow?.querySelector(".chatbot-header-actions");

  const intro = chatWindow?.querySelector(".chatbot-intro");
  const suggestions = chatWindow?.querySelector(".chatbot-suggestions");
  const messages = document.getElementById("chatbot-messages");
  const composer = chatWindow?.querySelector(".chatbot-composer");

  if (
    !launcher || !chatWindow || !closeButton ||
    !header || !input || !sendButton ||
    !messages || !composer
  ) {
    console.error("[SortSmart Chat] Required chatbot elements were not found.");
    return;
  }

  let conversationId = localStorage.getItem(STORAGE_KEY);
  let sending = false;
  let history = [];
  let mobileHistoryOpen = false;

  /* =====================================================
     1. INITIAL CLOSED STATE
  ===================================================== */

  chatWindow.hidden = true;
  chatWindow.setAttribute("hidden", "");
  launcher.classList.remove("chatbot-launcher-hidden");

  /* =====================================================
     2. BUILD CHAT LAYOUT
  ===================================================== */

  const layout = document.createElement("div");
  layout.className = "chatbot-layout";

  const sidebar = document.createElement("aside");
  sidebar.id = "chatbot-sidebar";
  sidebar.className = "chatbot-sidebar";

  sidebar.innerHTML = `
    <div class="chatbot-sidebar-top">
      <div class="chatbot-sidebar-heading">
        <span>Conversations</span>
        <span class="chatbot-history-count" id="chatbot-history-count">0</span>
      </div>

      <button type="button" class="chatbot-new-chat" id="chatbot-new-chat">
        <span aria-hidden="true">＋</span>
        <span>New chat</span>
      </button>
    </div>

    <div class="chatbot-history-label">RECENT CHATS</div>

    <div class="chatbot-history-list" id="chatbot-history-list">
      <div class="chatbot-history-empty">Loading conversations...</div>
    </div>

    <div class="chatbot-sidebar-bottom">
      <button type="button" class="chatbot-clear-history" id="chatbot-clear-history">
        Clear all history
      </button>
    </div>
  `;

  const main = document.createElement("main");
  main.className = "chatbot-main";

  if (intro) main.appendChild(intro);
  if (suggestions) main.appendChild(suggestions);

  main.appendChild(messages);
  main.appendChild(composer);

  header.insertAdjacentElement("afterend", layout);
  layout.append(sidebar, main);

  const historyList = document.getElementById("chatbot-history-list");
  const historyCount = document.getElementById("chatbot-history-count");
  const newChatButton = document.getElementById("chatbot-new-chat");
  const clearHistoryButton = document.getElementById("chatbot-clear-history");

  /* =====================================================
     3. HEADER CONTROLS
  ===================================================== */

  const historyToggle = document.createElement("button");
  historyToggle.type = "button";
  historyToggle.className = "chatbot-header-button chatbot-mobile-history";
  historyToggle.textContent = "History";
  historyToggle.setAttribute("aria-label", "Toggle conversation history");

  const headerNewChat = document.createElement("button");
  headerNewChat.type = "button";
  headerNewChat.className = "chatbot-header-button chatbot-header-new";
  headerNewChat.textContent = "＋ New chat";

  // HISTORY BUTTON — TOGGLE SIDEBAR
historyToggle.addEventListener("click", () => {
  sidebar.classList.toggle("history-hidden");
});

  if (headerActions) {
    headerActions.prepend(headerNewChat);
    headerActions.prepend(historyToggle);
  }

  function setHistoryVisibility(open) {
    mobileHistoryOpen = open;
    sidebar.classList.toggle("mobile-open", open);
    historyToggle.classList.toggle("active", open);
  }

  historyToggle.addEventListener("click", () => {
    setHistoryVisibility(!mobileHistoryOpen);
  });

  /* =====================================================
     4. OPEN AND CLOSE
  ===================================================== */

  function openChat() {
    chatWindow.hidden = false;
    chatWindow.removeAttribute("hidden");

    launcher.classList.add("chatbot-launcher-hidden");

    loadHistory(true);

    requestAnimationFrame(() => input.focus());
  }

  function closeChat() {
    chatWindow.hidden = true;
    chatWindow.setAttribute("hidden", "");

    launcher.classList.remove("chatbot-launcher-hidden");

    setHistoryVisibility(false);
  }

  launcher.type = "button";
  closeButton.type = "button";

  closeButton.setAttribute("aria-label", "Close chatbot");
  closeButton.setAttribute("title", "Close chatbot");
/* Prevent dragging from triggering chatbot opening */

let launcherPointerStart = null;
let launcherWasDragged = false;

launcher.addEventListener("pointerdown", event => {
  launcherPointerStart = {
    x: event.clientX,
    y: event.clientY
  };

  launcherWasDragged = false;
}, true);

window.addEventListener("pointermove", event => {
  if (!launcherPointerStart) return;

  const dx = event.clientX - launcherPointerStart.x;
  const dy = event.clientY - launcherPointerStart.y;

  if (Math.hypot(dx, dy) > 8) {
    launcherWasDragged = true;
  }
}, true);

window.addEventListener("pointerup", () => {
  launcherPointerStart = null;
}, true);

launcher.addEventListener("click", event => {
  if (launcherWasDragged) {
    event.preventDefault();
    event.stopImmediatePropagation();
    launcherWasDragged = false;
  }
}, true);
  launcher.addEventListener("click", event => {
    event.preventDefault();
    openChat();
  });

  closeButton.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    closeChat();
  });

  /* =====================================================
     5. MESSAGE DISPLAY
  ===================================================== */

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function addMessage(text, sender) {
    const message = document.createElement("div");
    message.className = `chatbot-message chatbot-${sender}`;

    const bubble = document.createElement("div");
    bubble.className = "chatbot-message-bubble";
    bubble.textContent = text;

    message.appendChild(bubble);
    messages.appendChild(message);

    scrollToBottom();
    return message;
  }

  function showWelcome() {
    messages.innerHTML = "";

    if (intro) intro.hidden = false;
    if (suggestions) suggestions.hidden = false;
  }

  function hideWelcome() {
    if (intro) intro.hidden = true;
    if (suggestions) suggestions.hidden = true;
  }

  function showTyping() {
    const typing = document.createElement("div");
    typing.className = "chatbot-message chatbot-assistant chatbot-typing";
    typing.id = "chatbot-typing";

    typing.innerHTML = `
      <div class="chatbot-message-bubble">
        <span></span><span></span><span></span>
      </div>
    `;

    messages.appendChild(typing);
    scrollToBottom();
  }

  function removeTyping() {
    document.getElementById("chatbot-typing")?.remove();
  }

  /* =====================================================
     6. DATE FORMATTING
  ===================================================== */

  function formatDate(value) {
    if (!value) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short"
    });
  }

  /* =====================================================
     7. LOAD HISTORY
  ===================================================== */

  async function loadHistory(openLatest = false) {
    historyList.innerHTML =
      '<div class="chatbot-history-empty">Loading conversations...</div>';

    try {
      const response = await fetch(`${API}/conversations`);

      if (!response.ok) {
        throw new Error("Could not load conversation history.");
      }

      const result = await response.json();

      history = Array.isArray(result)
        ? result
        : Array.isArray(result.conversations)
          ? result.conversations
          : [];

      renderHistory();

      if (openLatest && history.length > 0) {
        const saved = history.find(
          item => String(item.id) === String(conversationId)
        );

        const latest = saved || history[0];

        if (!saved) {
          conversationId = latest.id;
          localStorage.setItem(STORAGE_KEY, conversationId);
        }

        await loadConversation(conversationId);

      } else if (openLatest && history.length === 0) {
        conversationId = null;
        localStorage.removeItem(STORAGE_KEY);
        showWelcome();
      }

    } catch (error) {
      console.error("[SortSmart Chat] History error:", error);

      historyList.innerHTML =
        '<div class="chatbot-history-empty">History could not be loaded.</div>';
    }
  }

  function renderHistory() {
    historyList.innerHTML = "";
    historyCount.textContent = String(history.length);

    if (!history.length) {
      historyList.innerHTML = `
        <div class="chatbot-history-empty">
          No conversations yet.<br />
          Start a new chat to begin.
        </div>
      `;
      return;
    }

    history.forEach(conversation => {
      const item = document.createElement("div");
      item.className = "chatbot-history-item";

      if (String(conversation.id) === String(conversationId)) {
        item.classList.add("active");
      }

      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "chatbot-history-open";

      const title = document.createElement("span");
      title.className = "chatbot-history-title";
      title.textContent = conversation.title || "New conversation";

      const date = document.createElement("span");
      date.className = "chatbot-history-date";
      date.textContent = formatDate(
        conversation.updated_at || conversation.created_at
      );

      openButton.append(title, date);

      openButton.addEventListener("click", async () => {
        await loadConversation(conversation.id);
        setHistoryVisibility(false);
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "chatbot-history-delete";
      deleteButton.textContent = "×";
      deleteButton.title = "Delete conversation";
      deleteButton.setAttribute("aria-label", "Delete conversation");

      deleteButton.addEventListener("click", async event => {
        event.stopPropagation();
        await deleteConversation(conversation.id);
      });

      item.append(openButton, deleteButton);
      historyList.appendChild(item);
    });
  }

  /* =====================================================
     8. OPEN SAVED CONVERSATION
  ===================================================== */

  async function loadConversation(id) {
    try {
      const response = await fetch(
        `${API}/conversations/${encodeURIComponent(id)}/messages`
      );

      if (!response.ok) {
        throw new Error("Could not open this conversation.");
      }

      const data = await response.json();

      conversationId = id;
      localStorage.setItem(STORAGE_KEY, id);

      messages.innerHTML = "";
      hideWelcome();

      const savedMessages = Array.isArray(data.messages)
        ? data.messages
        : [];

      if (!savedMessages.length) {
        showWelcome();
      } else {
        savedMessages.forEach(message => {
          const sender =
            message.role === "user" ? "user" : "assistant";

          addMessage(
            message.content || message.message || "",
            sender
          );
        });
      }

      renderHistory();

    } catch (error) {
      console.error("[SortSmart Chat] Conversation error:", error);

      addMessage(
        "I couldn't open that conversation. Please try again.",
        "assistant"
      );
    }
  }

  /* =====================================================
     9. NEW CHAT
  ===================================================== */

  function startNewChat() {
    if (sending) return;

    conversationId = null;
    localStorage.removeItem(STORAGE_KEY);

    showWelcome();
    renderHistory();
    setHistoryVisibility(false);

    input.value = "";
    input.focus();
  }

  newChatButton.addEventListener("click", startNewChat);
  headerNewChat.addEventListener("click", startNewChat);

  /* =====================================================
     10. DELETE CONVERSATION
  ===================================================== */

  async function deleteConversation(id) {
    if (!window.confirm("Delete this conversation permanently?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/conversations/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Conversation could not be deleted.");
      }

      if (String(conversationId) === String(id)) {
        conversationId = null;
        localStorage.removeItem(STORAGE_KEY);
        showWelcome();
      }

      await loadHistory(false);

    } catch (error) {
      console.error("[SortSmart Chat] Delete error:", error);
      window.alert("Could not delete this conversation. Please try again.");
    }
  }

  /* =====================================================
     11. CLEAR ALL HISTORY
  ===================================================== */

  clearHistoryButton.addEventListener("click", async () => {
    if (sending || !history.length) return;

    if (!window.confirm(
      "Are you sure you want to permanently delete all conversations?"
    )) {
      return;
    }

    clearHistoryButton.disabled = true;

    try {
      for (const conversation of history) {
        const response = await fetch(
          `${API}/conversations/${encodeURIComponent(conversation.id)}`,
          { method: "DELETE" }
        );

        if (!response.ok) {
          throw new Error("Some conversations could not be deleted.");
        }
      }

      conversationId = null;
      localStorage.removeItem(STORAGE_KEY);

      showWelcome();
      await loadHistory(false);

    } catch (error) {
      console.error("[SortSmart Chat] Clear history error:", error);
      window.alert("Some conversations could not be deleted. Please try again.");
      await loadHistory(false);

    } finally {
      clearHistoryButton.disabled = false;
    }
  });

  /* =====================================================
     12. SEND MESSAGE
  ===================================================== */

  async function sendMessage(text = input.value.trim()) {
    if (!text || sending) return;

    sending = true;
    sendButton.disabled = true;
    input.disabled = true;

    hideWelcome();
    addMessage(text, "user");

    input.value = "";
    showTyping();

    try {
      const response = await fetch(`${API}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          conversationId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "The AI could not respond.");
      }

      if (data.conversationId) {
        conversationId = data.conversationId;
        localStorage.setItem(STORAGE_KEY, conversationId);
      }

      removeTyping();

      addMessage(
        data.reply || "I couldn't generate a response. Please try again.",
        "assistant"
      );

      await loadHistory(false);

    } catch (error) {
      removeTyping();

      console.error("[SortSmart Chat] Send error:", error);

      addMessage(
        `Sorry, something went wrong: ${error.message}`,
        "assistant"
      );

    } finally {
      sending = false;
      sendButton.disabled = false;
      input.disabled = false;
      input.focus();
    }
  }

  sendButton.type = "button";

  sendButton.addEventListener("click", event => {
    event.preventDefault();
    sendMessage();
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });

  /* =====================================================
     13. SUGGESTED PROMPTS
  ===================================================== */

  if (suggestions) {
    suggestions.querySelectorAll(".chatbot-suggestion").forEach(button => {
      button.type = "button";

      button.addEventListener("click", () => {
        const prompt =
          button.dataset.prompt || button.textContent.trim();

        if (prompt) sendMessage(prompt);
      });
    });
  }

  /* =====================================================
     14. INITIALIZE
  ===================================================== */

  showWelcome();

  // Load history without opening the chatbot.
  loadHistory(false);

  console.log("[SortSmart Chat] Professional chatbot initialized.");

})();
