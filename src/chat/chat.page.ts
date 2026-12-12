// Página de teste mobile-first, servida em GET /chat.
// Usa apenas HTML/CSS/JS nativos, sem dependências novas.
export const CHAT_PAGE = String.raw`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#0b1020" />
  <title>Chat de Pedidos</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b1020;
      --panel: #141a2e;
      --assistant: #1c2440;
      --text: #e9edf7;
      --muted: #9aa6c4;
      --accent: #6ea8fe;
      --accent-2: #8b5cf6;
      --user: #2b6cff;
      --danger: #ff6b6b;
      --border: #2a3456;
    }
    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body {
      margin: 0;
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(1100px 560px at 50% -10%, #1a2450 0%, var(--bg) 58%);
      color: var(--text);
    }
    header {
      flex: 0 0 auto;
      padding: 16px 18px 8px;
      text-align: center;
    }
    header h1 { margin: 0; font-size: 1.12rem; letter-spacing: .2px; }
    header p { margin: 5px 0 0; color: var(--muted); font-size: .78rem; }
    .chips {
      flex: 0 0 auto;
      display: flex;
      gap: 8px;
      padding: 8px 14px 10px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .chips::-webkit-scrollbar { display: none; }
    .chip {
      flex: 0 0 auto;
      background: var(--panel);
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 8px 13px;
      font-size: .78rem;
      cursor: pointer;
    }
    .chip:active { transform: scale(.97); }
    main {
      flex: 1 1 auto;
      width: 100%;
      max-width: 760px;
      margin: 0 auto;
      padding: 8px 14px 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      -webkit-overflow-scrolling: touch;
    }
    .msg {
      max-width: 90%;
      padding: 10px 13px;
      border-radius: 14px;
      line-height: 1.45;
      font-size: .94rem;
      word-wrap: break-word;
      overflow-wrap: anywhere;
      border: 1px solid var(--border);
    }
    .msg.user {
      align-self: flex-end;
      background: linear-gradient(135deg, var(--user), var(--accent-2));
      border-color: transparent;
      border-bottom-right-radius: 4px;
      white-space: pre-wrap;
    }
    .msg.assistant {
      align-self: flex-start;
      background: var(--assistant);
      border-bottom-left-radius: 4px;
    }
    .msg.error {
      align-self: flex-start;
      background: rgba(255, 107, 107, .12);
      border-color: rgba(255, 107, 107, .45);
      color: #ffd7d7;
      white-space: pre-wrap;
    }
    .typing { color: var(--muted); font-style: italic; }
    footer {
      flex: 0 0 auto;
      padding: 8px 14px calc(12px + env(safe-area-inset-bottom));
      background: linear-gradient(to top, var(--bg) 68%, transparent);
    }
    form {
      display: flex;
      gap: 8px;
      width: 100%;
      max-width: 760px;
      margin: 0 auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 7px;
    }
    input {
      flex: 1;
      min-width: 0;
      background: transparent;
      border: 0;
      outline: 0;
      color: var(--text);
      font-size: 1rem;
      padding: 9px 10px;
    }
    input::placeholder { color: var(--muted); }
    button.send {
      flex: 0 0 auto;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #fff;
      border: 0;
      border-radius: 12px;
      padding: 10px 16px;
      font-size: .9rem;
      font-weight: 600;
      cursor: pointer;
    }
    button.send:disabled { opacity: .5; cursor: default; }
    .hint {
      max-width: 760px;
      margin: 7px auto 0;
      color: var(--muted);
      font-size: .7rem;
      text-align: center;
    }
  </style>
</head>
<body>
  <header>
    <h1>Chat de Pedidos</h1>
    <p>Pergunte sobre os pedidos. Cada pergunta é independente.</p>
  </header>

  <div class="chips" id="chips">
    <button class="chip" data-q="Qual é o status do pedido 1?">Status do pedido 1</button>
    <button class="chip" data-q="Quais pedidos estão entregues?">Entregues</button>
    <button class="chip" data-q="Quais pedidos estão em preparo?">Em preparo</button>
    <button class="chip" data-q="Quais pedidos foram cancelados?">Cancelados</button>
    <button class="chip" data-q="Olá, tudo bem?">Sem tool</button>
  </div>

  <main id="messages" aria-live="polite">
    <div class="msg assistant">Olá! Eu consulto os pedidos reais do banco. O que você quer saber?</div>
  </main>

  <footer>
    <form id="form">
      <input id="input" type="text" placeholder="Ex.: qual o status do pedido 1?" autocomplete="off" enterkeyhint="send" />
      <button class="send" id="send" type="submit">Enviar</button>
    </form>
    <p class="hint">As tools chamadas aparecem no log do servidor.</p>
  </footer>

  <script>
    var messages = document.getElementById('messages');
    var form = document.getElementById('form');
    var input = document.getElementById('input');
    var send = document.getElementById('send');

    function escapeHtml(text) {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function formatMessage(text) {
      var safe = escapeHtml(text);
      safe = safe.replace(/\n\s*[\*\-]\s+/g, '\n• ');
      safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      safe = safe.replace(/\n/g, '<br>');
      return safe;
    }

    function scrollToBottom() {
      messages.scrollTop = messages.scrollHeight;
    }

    function addMessage(text, kind) {
      var el = document.createElement('div');
      el.className = 'msg ' + kind;
      if (kind === 'assistant') {
        el.innerHTML = formatMessage(text);
      } else {
        el.textContent = text;
      }
      messages.appendChild(el);
      scrollToBottom();
      return el;
    }

    function setBusy(busy) {
      send.disabled = busy;
      input.disabled = busy;
      var typing = document.getElementById('typing');
      if (busy) {
        if (!typing) {
          typing = document.createElement('div');
          typing.className = 'msg assistant typing';
          typing.id = 'typing';
          typing.textContent = 'Consultando...';
          messages.appendChild(typing);
          scrollToBottom();
        }
      } else if (typing) {
        typing.remove();
      }
    }

    async function ask(question) {
      var text = question.trim();
      if (!text) return;

      addMessage(text, 'user');
      input.value = '';
      setBusy(true);

      try {
        var res = await fetch('/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mensagem: text })
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok) {
          var motivo = data.message || data.error || ('HTTP ' + res.status);
          addMessage('Erro: ' + motivo, 'error');
        } else {
          addMessage(data.resposta || '(sem resposta)', 'assistant');
        }
      } catch (err) {
        addMessage('Falha de rede: ' + err.message, 'error');
      } finally {
        setBusy(false);
        input.focus();
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ask(input.value);
    });

    document.getElementById('chips').addEventListener('click', function (event) {
      var chip = event.target.closest('.chip');
      if (chip) ask(chip.getAttribute('data-q'));
    });
  </script>
</body>
</html>`;
