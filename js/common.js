/* =========================================================
   SORTSMART AI — GLOBAL WEBSITE SYSTEM
   Navigation, Theme, Footer and Premium AI Assistant
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* =====================================================
     1. HEADER AND NAVIGATION
  ===================================================== */

  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");



const navigation = `
    <header class="site-header">
      <div class="nav-container">

        <a class="logo" href="index.html" aria-label="SortSmart AI Home">
          <img
            src="Images/sortsmart-logo2.png"
            alt="SortSmart AI"
            class="logo-image">
        </a>

        <button
          class="nav-toggle"
          type="button"
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="main-navigation">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav class="nav-links" id="main-navigation"
             aria-label="Main navigation">

          <a href="index.html">Home</a>
          <a href="scanner.html">Scanner</a>
          <a href="guide.html">Guide</a>
          <a href="dashboard.html">Dashboard</a>
          <a href="assistant.html">AI Assistant</a>
          <a href="how-it-works.html">How It Works</a>
          <a href="about.html">About</a>
          <a href="help.html">Help</a>

          <a href="login.html" class="nav-login">Log In</a>
          <a href="signup.html" class="nav-signup">Sign Up</a>

          <a href="settings.html" class="nav-settings"
             aria-label="Settings" title="Settings">⚙</a>

        </nav>

      </div>
    </header>
  `;

  if (header) {
    header.innerHTML = navigation;

    const currentPage =
      window.location.pathname.split("/").pop() || "index.html";

    header.querySelectorAll(".nav-links a").forEach(link => {
      if (link.getAttribute("href") === currentPage) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
       
/* =====================================================
   SORTSMART — SHARED NAVIGATION DESIGN
   Applied automatically across every page
===================================================== */

if (!document.getElementById("sortsmart-shared-header-style")) {

    const headerStyle = document.createElement("style");

    headerStyle.id = "sortsmart-shared-header-style";

    headerStyle.textContent = `

      .site-header {
        position: sticky;
        top: 0;
        z-index: 1000;
        width: 100%;
        background: rgba(255,255,255,.98);
        border-bottom: 1px solid #e5eee7;
        box-shadow: 0 3px 16px rgba(20,60,35,.045);
        backdrop-filter: blur(14px);
      }

      .site-header .nav-container {
        width: 94%;
        max-width: 1800px;
        min-height: 96px;
        margin: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .site-header .logo {
        flex: 0 0 72px;
        display: flex;
        align-items: center;
      }

      .site-header .logo-image {
        width: 72px;
        height: 72px;
        object-fit: contain;
      }

      .site-header .nav-links {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: flex-end;
        gap: 5px;
        min-width: 0;
      }

      .site-header .nav-links a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 9px 9px;
        border-radius: 8px;
        color: #607267;
        font-size: 12px;
        font-weight: 650;
        text-decoration: none;
        white-space: nowrap;
        transition: .2s ease;
      }

      .site-header .nav-links a:hover,
      .site-header .nav-links a.active {
        color: #168653;
        background: #eaf6ed;
      }

      .site-header .nav-links .nav-login {
        margin-left: 8px;
        border: 1px solid #168653;
        color: #168653;
      }

      .site-header .nav-links .nav-signup {
        background: #168653;
        border: 1px solid #168653;
        color: white;
      }

      .site-header .nav-links .nav-signup:hover {
        background: #106c42;
        color: white;
      }

      .site-header .nav-links .nav-settings {
        width: 38px;
        height: 38px;
        padding: 0;
        margin-left: 3px;
        font-size: 21px;
      }

      .site-header .nav-toggle {
        display: none;
      }

      @media (max-width: 1200px) {

        .site-header .nav-container {
          min-height: 84px;
          position: relative;
        }

        .site-header .logo,
        .site-header .logo-image {
          width: 64px;
          height: 64px;
        }

        .site-header .logo {
          flex-basis: 64px;
        }

        .site-header .nav-toggle {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 44px;
          height: 44px;
          margin-left: auto;
          border: 1px solid #dcebe0;
          border-radius: 10px;
          background: #f0f7f1;
          cursor: pointer;
        }

        .site-header .nav-toggle span {
          width: 21px;
          height: 2px;
          background: #168653;
          border-radius: 3px;
        }

        .site-header .nav-links {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          flex-direction: column;
          align-items: stretch;
          gap: 5px;
          padding: 15px;
          background: white;
          border: 1px solid #e5eee7;
          border-radius: 0 0 12px 12px;
          box-shadow: 0 12px 24px rgba(20,60,35,.10);
        }

        .site-header .nav-links.nav-open {
          display: flex;
        }

        .site-header .nav-links a {
          width: 100%;
          justify-content: flex-start;
          padding: 12px 14px;
          font-size: 13px;
        }

        .site-header .nav-links .nav-settings {
          justify-content: center;
          width: 42px;
        }
      }

    `;

    document.head.appendChild(headerStyle);
}



    });

    const toggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".nav-links");

    toggle.addEventListener("click", () => {
      const isOpen =
        toggle.getAttribute("aria-expanded") === "true";

      toggle.setAttribute("aria-expanded", String(!isOpen));

      toggle.setAttribute(
        "aria-label",
        isOpen ? "Open navigation menu" : "Close navigation menu"
      );

      nav.classList.toggle("nav-open", !isOpen);
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation menu");
      });
    });
  }


  /* =====================================================
     2. PROFESSIONAL WEBSITE FOOTER
  ===================================================== */


const footerContent = `
    <footer class="site-footer">

      <div class="footer-content">

        <div class="footer-brand">

          <a href="index.html" class="footer-logo-image-link"
             aria-label="SortSmart AI Home">
            <img
              src="Images/sortsmart-logo4.png"
              alt="SortSmart1"
              class="footer-logo-image">
          </a>

          <span class="footer-tagline">
            Simple. Smart. Responsible.
          </span>

          <p>
            Smarter waste decisions start with better information.
            Making responsible waste management more accessible
            through technology.
          </p>

          <div class="footer-status">
            <span class="footer-status-dot"></span>
            AI-powered waste intelligence
          </div>

        </div>

        <div class="footer-links">
          <h4>Explore</h4>
          <a href="scanner.html">AI Scanner</a>
          <a href="guide.html">Disposal Guide</a>
          <a href="dashboard.html">Green Impact Dashboard</a>
          <a href="assistant.html">AI Insights</a>
        </div>

        <div class="footer-links">
          <h4>Discover</h4>
          <a href="how-it-works.html">How It Works</a>
          <a href="about.html">About SortSmart</a>
          <a href="help.html">Help Centre</a>
          <a href="settings.html">Settings</a>
        </div>

      </div>

      <div class="footer-bottom">

        <p>
          © <span data-current-year></span> SortSmart AI.
          All rights reserved.
        </p>

        <p>Designed for a more responsible future.</p>

      </div>

    </footer>
  `;

  if (footer) {
    footer.innerHTML = footerContent;
  }


  /* =====================================================
     3. COPYRIGHT YEAR
  ===================================================== */

  document.querySelectorAll("[data-current-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });


  /* =====================================================
     4. GLOBAL THEME SYSTEM
  ===================================================== */

  function applyTheme(theme) {
    const selected = theme === "dark" ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", selected);

    document.body.classList.toggle(
      "dark-mode",
      selected === "dark"
    );

    try {
      localStorage.setItem("sortsmart-theme", selected);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
  }

  let savedTheme = "light";

  try {
    savedTheme =
      localStorage.getItem("sortsmart-theme") || "light";
  } catch (error) {
    console.warn("Theme preference could not be loaded.", error);
  }

  applyTheme(savedTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme");

      applyTheme(current === "dark" ? "light" : "dark");
    });
  });


  /* =====================================================
     5. CHATBOT STYLESHEET
  ===================================================== */

  if (!document.getElementById("sortsmart-chatbot-css")) {
    const css = document.createElement("link");

    css.id = "sortsmart-chatbot-css";
    css.rel = "stylesheet";
    css.href = "css/chatbot.css?v=20261214premium1";

    document.head.appendChild(css);
  }


  /* =====================================================
     6. PREMIUM SORTSMART AI CHATBOT INTERFACE
  ===================================================== */

  if (!document.getElementById("sortsmart-chatbot")) {

    document.body.insertAdjacentHTML("beforeend", `

      <div id="sortsmart-chatbot">

        <!-- Floating launcher -->

        <button
          id="chatbot-launcher"
          type="button"
          aria-label="Open SortSmart AI Assistant"
          aria-controls="chatbot-window"
          aria-expanded="false">

          <span class="chatbot-launcher-icon" aria-hidden="true">
            ✦
          </span>

        </button>


        <!-- Main assistant window -->

        <section
          id="chatbot-window"
          class="sortsmart-chat-window"
          aria-label="SortSmart AI Assistant"
          aria-hidden="true"
          hidden>


          <!-- Header -->

          
<header class="chatbot-header">

  <div class="chatbot-header-brand">

    <div class="chatbot-avatar" aria-hidden="true">
      <span>✦</span>
    </div>

    <div class="chatbot-header-text">

      <div class="chatbot-title-row">
        <h2>SortSmart AI</h2>
        <span class="chatbot-ai-badge">AI</span>
      </div>

      <div class="chatbot-subtitle">
        <span class="chatbot-online-dot"></span>
        <span class="chatbot-subtitle-text">
          Your Smart AI Assistant
        </span>
      </div>

    </div>
  </div>

  <div class="chatbot-header-actions">

    <button
      id="chatbot-close"
      class="chatbot-close"
      type="button"
      aria-label="Close assistant">
      <span aria-hidden="true">×</span>
    </button>

  </div>

</header>

          <!-- Assistant introduction -->

          <div class="chatbot-intro">

            <div class="chatbot-intro-label">
  YOUR SMART ASSISTANT
</div>

            <h3>How can I help you today?</h3>

            <p>
              Ask questions, explore ideas and get helpful
              explanations across a wide range of topics.
            </p>

          </div>


          <!-- Suggested prompts -->

          <div class="chatbot-suggestions" id="chatbot-suggestions">

            <button
              type="button"
              class="chatbot-suggestion"
              data-chat-prompt="How can I recycle plastic responsibly?">

              <span class="suggestion-icon">♻</span>
              <span>Plastic recycling</span>

            </button>

            <button
              type="button"
              class="chatbot-suggestion"
              data-chat-prompt="Explain how waste segregation works.">

              <span class="suggestion-icon">◇</span>
              <span>Waste segregation</span>

            </button>

            <button
              type="button"
              class="chatbot-suggestion"
              data-chat-prompt="What are some practical ways to reduce household waste?">

              <span class="suggestion-icon">✧</span>
              <span>Reduce household waste</span>

            </button>

          </div>


          <!-- Conversation messages -->

          <div
            id="chatbot-messages"
            class="chatbot-messages"
            aria-live="polite"
            aria-relevant="additions text">

            <div class="bot-message">

              Hello! I'm SortSmart AI.

              I can help you understand waste management,
              recycling, science, technology and much more.

              What would you like to explore?

            </div>

          </div>


          <!-- Message composer -->

          <div class="chatbot-composer">

            <div class="chatbot-composer-inner">

              <input
                id="chatbot-input"
                type="text"
                placeholder="Message SortSmart AI..."
                maxlength="2000"
                autocomplete="off"
                aria-label="Type your message">

              <button
                id="chatbot-send"
                type="button"
                aria-label="Send message">

                <span aria-hidden="true">↑</span>

              </button>

            </div>

            <div class="chatbot-composer-footer">
              <span>Powered by SortSmart AI</span>
              <span>Enter to send</span>
            </div>

          </div>


        </section>

      </div>

    `);
  }


  /* =====================================================
     7. SUGGESTED PROMPT BUTTONS
  ===================================================== */

  const suggestionButtons =
    document.querySelectorAll(".chatbot-suggestion");

  const chatbotInput =
    document.getElementById("chatbot-input");

  suggestionButtons.forEach(button => {
    button.addEventListener("click", () => {
      if (!chatbotInput) return;

      chatbotInput.value = button.dataset.chatPrompt || "";
      chatbotInput.focus();

      const sendButton =
        document.getElementById("chatbot-send");

      if (sendButton) {
        sendButton.click();
      }
    });
  });


  /* =====================================================
     8. DRAGGABLE FLOATING LAUNCHER
  ===================================================== */

  const launcher =
    document.getElementById("chatbot-launcher");

  if (launcher) {

    let dragging = false;
    let moved = false;

    let startX = 0;
    let startY = 0;

    let initialLeft = 0;
    let initialTop = 0;

    const dragThreshold = 6;

    try {
      const savedPosition =
        JSON.parse(localStorage.getItem("sortsmart-ai-position"));

      if (
        savedPosition &&
        Number.isFinite(savedPosition.left) &&
        Number.isFinite(savedPosition.top)
      ) {
        launcher.style.position = "fixed";
        launcher.style.left = savedPosition.left + "px";
        launcher.style.top = savedPosition.top + "px";
        launcher.style.right = "auto";
        launcher.style.bottom = "auto";
      }
    } catch (error) {
      console.warn("Saved chatbot position could not be loaded.");
    }

    launcher.addEventListener("pointerdown", event => {

      if (event.button !== 0) return;

      const rect = launcher.getBoundingClientRect();

      dragging = true;
      moved = false;

      startX = event.clientX;
      startY = event.clientY;

      initialLeft = rect.left;
      initialTop = rect.top;

      launcher.setPointerCapture(event.pointerId);

    });

    launcher.addEventListener("pointermove", event => {

      if (!dragging) return;

      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;

      if (
        Math.abs(deltaX) > dragThreshold ||
        Math.abs(deltaY) > dragThreshold
      ) {
        moved = true;
      }

      if (!moved) return;

      const rect = launcher.getBoundingClientRect();

      const maxLeft =
        window.innerWidth - rect.width - 8;

      const maxTop =
        window.innerHeight - rect.height - 8;

      const newLeft = Math.max(
        8,
        Math.min(maxLeft, initialLeft + deltaX)
      );

      const newTop = Math.max(
        8,
        Math.min(maxTop, initialTop + deltaY)
      );

      launcher.style.position = "fixed";
      launcher.style.left = newLeft + "px";
      launcher.style.top = newTop + "px";
      launcher.style.right = "auto";
      launcher.style.bottom = "auto";

    });

    function finishDragging() {

      if (!dragging) return;

      dragging = false;

      if (moved) {

        launcher.dataset.dragged = "true";

        const rect = launcher.getBoundingClientRect();

        try {
          localStorage.setItem(
            "sortsmart-ai-position",
            JSON.stringify({
              left: rect.left,
              top: rect.top
            })
          );
        } catch (error) {
          console.warn("Chatbot position could not be saved.");
        }

        /*
          Reset after the browser finishes the click event.
          The chatbot click handler can then ignore the drag click.
        */

        window.setTimeout(() => {
          launcher.dataset.dragged = "false";
        }, 0);
      }
    }

    launcher.addEventListener("pointerup", finishDragging);
    launcher.addEventListener("pointercancel", finishDragging);

    window.addEventListener("resize", () => {

      if (
        launcher.style.left === "" ||
        launcher.style.top === ""
      ) {
        return;
      }

      const rect = launcher.getBoundingClientRect();

      launcher.style.left =
        Math.max(
          8,
          Math.min(
            window.innerWidth - rect.width - 8,
            rect.left
          )
        ) + "px";

      launcher.style.top =
        Math.max(
          8,
          Math.min(
            window.innerHeight - rect.height - 8,
            rect.top
          )
        ) + "px";

    });

  }


  /* =====================================================
     9. LOAD CHATBOT JAVASCRIPT
  ===================================================== */

  if (!document.getElementById("sortsmart-chatbot-js")) {

    const script = document.createElement("script");

    script.id = "sortsmart-chatbot-js";
    script.src = "js/chatbot.js?v=20261214premium1";
    script.async = false;

    document.body.appendChild(script);
  }

});