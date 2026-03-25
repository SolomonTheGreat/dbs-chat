// ==================== State ====================
let currentSkill = 'dbs';
let messages = [];
let isStreaming = false;
let config = {
  provider: 'minimax',
  apiKey: '',
  baseUrl: '',
  model: 'MiniMax-M2.7'
};

// Load saved config
try {
  const saved = localStorage.getItem('dbs-config');
  if (saved) Object.assign(config, JSON.parse(saved));
} catch(e) {}
updateStatus();

// ==================== API ====================
function getBaseUrl() {
  switch (config.provider) {
    case 'minimax': return 'https://api.minimax.io/v1';
    case 'minimax-cn': return 'https://api.minimaxi.com/v1';
    case 'openai-compatible': return config.baseUrl || '';
    default: return 'https://api.minimax.io/v1';
  }
}

async function callAPI(msgs) {
  const baseUrl = getBaseUrl();
  if (!baseUrl || !config.apiKey) throw new Error('请先配置 API Key');

  const systemMsg = { role: 'system', content: SKILLS[currentSkill] };
  const apiMessages = [systemMsg, ...msgs];

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model || 'MiniMax-M2.7',
      messages: apiMessages,
      stream: true
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`API 错误 (${response.status}): ${errText.slice(0, 200)}`);
  }
  return response;
}

// ==================== Markdown Renderer ====================
function renderMarkdown(text) {
  let html = text;

  // Code blocks
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  // HR
  html = html.replace(/^---$/gm, '<hr>');
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic (single *)
  html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
  // Blockquotes
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');
  html = html.replace(/<\/blockquote>\n<blockquote>/g, '<br>');

  // Tables
  html = html.replace(/^\|(.+)\|\s*\n\|[-| :]+\|\s*\n((?:\|.+\|\s*\n?)*)/gm, (match, header, body) => {
    const headers = header.split('|').map(h => h.trim()).filter(Boolean);
    const rows = body.trim().split('\n').filter(Boolean).map(row =>
      row.split('|').map(c => c.trim()).filter(Boolean)
    );
    let t = '<table><thead><tr>';
    headers.forEach(h => t += `<th>${h}</th>`);
    t += '</tr></thead><tbody>';
    rows.forEach(row => {
      t += '<tr>';
      row.forEach(c => t += `<td>${c}</td>`);
      t += '</tr>';
    });
    return t + '</tbody></table>';
  });

  // Lists
  html = html.replace(/^[-*] (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  html = html.replace(/((?:<li>.*<\/li>\s*)+)/g, '<ul>$1</ul>');

  // Paragraphs
  const lines = html.split('\n');
  let result = '';
  let inBlock = false;

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (!inBlock) result += '<br>';
      continue;
    }
    if (trimmed.startsWith('<h') || trimmed.startsWith('<hr') ||
        trimmed.startsWith('<pre') || trimmed.startsWith('<table') ||
        trimmed.startsWith('<ul') || trimmed.startsWith('<ol') ||
        trimmed.startsWith('<blockquote') || trimmed.startsWith('</')) {
      inBlock = true;
      result += line + '\n';
    } else {
      inBlock = false;
      result += '<p>' + line + '</p>\n';
    }
  }

  return result;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==================== UI Functions ====================
function switchSkill(el) {
  document.querySelectorAll('.skill-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  currentSkill = el.dataset.skill;
  document.getElementById('currentSkillName').textContent = SKILL_NAMES[currentSkill];
  clearChat();
}

function clearChat() {
  messages = [];
  const container = document.getElementById('chatContainer');
  container.innerHTML = '';
  const welcome = createWelcome();
  container.appendChild(welcome);
}

function createWelcome() {
  const div = document.createElement('div');
  div.className = 'welcome';
  div.id = 'welcome';
  div.innerHTML = `
    <div class="welcome-logo">D</div>
    <h2>DBS 商业诊断工具箱</h2>
    <p>基于 dontbesilent 的商业方法论，帮你消解问题、找到对标、诊断内容、优化开头、提升执行力。</p>
    <div class="welcome-cards">
      <div class="welcome-card" onclick="quickStart('我有一个商业问题想搞清楚')">
        <div class="card-title">🩺 商业问诊</div>
        <div class="card-desc">带着具体问题来，消解优先于回答</div>
      </div>
      <div class="welcome-card" onclick="quickStart('我想找一个值得模仿的对标')">
        <div class="card-title">🎯 找对标</div>
        <div class="card-desc">五重过滤法，排除一切干扰</div>
      </div>
      <div class="welcome-card" onclick="quickStart('我有个选题想知道怎么做内容')">
        <div class="card-title">📝 内容诊断</div>
        <div class="card-desc">五维检测，诊断不代写</div>
      </div>
      <div class="welcome-card" onclick="quickStart('我知道该做什么但就是做不动')">
        <div class="card-title">⚡ 执行力自检</div>
        <div class="card-desc">阿德勒框架，找到真正原因</div>
      </div>
    </div>
  `;
  return div;
}

function addMessage(role, content) {
  const container = document.getElementById('chatContainer');
  const welcome = document.getElementById('welcome');
  if (welcome) welcome.remove();

  const div = document.createElement('div');
  div.className = 'message';

  const avatarClass = role === 'user' ? 'user' : 'assistant';
  const avatarContent = role === 'user' ? '👤' : 'D';
  const roleLabel = role === 'user' ? '你' : 'DBS';

  div.innerHTML = `
    <div class="message-avatar ${avatarClass}">${avatarContent}</div>
    <div class="message-content">
      <div class="message-role">${roleLabel}</div>
      <div class="message-body">${role === 'user' ? escapeHtml(content).replace(/\n/g, '<br>') : renderMarkdown(content)}</div>
    </div>
  `;

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}

function addStreamMessage() {
  const container = document.getElementById('chatContainer');
  const welcome = document.getElementById('welcome');
  if (welcome) welcome.remove();

  const div = document.createElement('div');
  div.className = 'message';
  div.id = 'streamMsg';
  div.innerHTML = `
    <div class="message-avatar assistant">D</div>
    <div class="message-content">
      <div class="message-role">DBS</div>
      <div class="message-body"><div class="typing-indicator"><span></span><span></span><span></span></div></div>
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}

function showError(text) {
  const container = document.getElementById('chatContainer');
  const div = document.createElement('div');
  div.className = 'message';
  div.innerHTML = `
    <div class="message-avatar assistant">D</div>
    <div class="message-content">
      <div class="message-role">系统</div>
      <div class="error-msg">${escapeHtml(text)}</div>
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

// ==================== Chat Logic ====================
async function sendMessage(text) {
  const input = document.getElementById('inputBox');
  const content = text || input.value.trim();
  if (!content || isStreaming) return;

  if (!config.apiKey) {
    openSettings();
    return;
  }

  input.value = '';
  autoResize(input);
  isStreaming = true;
  document.getElementById('sendBtn').disabled = true;

  addMessage('user', content);
  messages.push({ role: 'user', content });

  const streamDiv = addStreamMessage();
  const msgBody = streamDiv.querySelector('.message-body');
  let assistantContent = '';

  try {
    const response = await callAPI(messages);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    msgBody.innerHTML = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') continue;

        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta;
          if (delta?.content) {
            assistantContent += delta.content;
            msgBody.innerHTML = renderMarkdown(assistantContent);
            document.getElementById('chatContainer').scrollTop =
              document.getElementById('chatContainer').scrollHeight;
          }
        } catch (e) {
          // skip malformed chunks
        }
      }
    }

    // If no streaming content was received, try non-streaming parse
    if (!assistantContent && buffer) {
      try {
        const json = JSON.parse(buffer);
        assistantContent = json.choices?.[0]?.message?.content || '';
        msgBody.innerHTML = renderMarkdown(assistantContent);
      } catch(e) {}
    }

    if (assistantContent) {
      messages.push({ role: 'assistant', content: assistantContent });
    }

    streamDiv.removeAttribute('id');

  } catch (err) {
    streamDiv.remove();
    showError(err.message);
  } finally {
    isStreaming = false;
    document.getElementById('sendBtn').disabled = false;
    document.getElementById('inputBox').focus();
  }
}

function quickStart(text) {
  sendMessage(text);
}

// ==================== Input Handling ====================
function handleKeyDown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  document.getElementById('sendBtn').disabled = !el.value.trim() || isStreaming;
}

// Enable send button on input
document.getElementById('inputBox').addEventListener('input', function() {
  document.getElementById('sendBtn').disabled = !this.value.trim() || isStreaming;
});

// ==================== Settings ====================
function openSettings() {
  document.getElementById('settingsModal').classList.add('active');
  document.getElementById('providerSelect').value = config.provider;
  document.getElementById('apiKeyInput').value = config.apiKey;
  document.getElementById('baseUrlInput').value = config.baseUrl;
  document.getElementById('modelInput').value = config.model;
  onProviderChange();
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('active');
}

function onProviderChange() {
  const provider = document.getElementById('providerSelect').value;
  const baseUrlGroup = document.getElementById('baseUrlGroup');
  const modelInput = document.getElementById('modelInput');

  baseUrlGroup.style.display = provider === 'openai-compatible' ? 'block' : 'none';

  if (provider === 'minimax' || provider === 'minimax-cn') {
    modelInput.placeholder = 'MiniMax-M2.7';
    if (!modelInput.value || modelInput.value.startsWith('MiniMax') || modelInput.value === 'gpt-4') {
      modelInput.value = 'MiniMax-M2.7';
    }
  }
}

function saveSettings() {
  config.provider = document.getElementById('providerSelect').value;
  config.apiKey = document.getElementById('apiKeyInput').value.trim();
  config.baseUrl = document.getElementById('baseUrlInput').value.trim();
  config.model = document.getElementById('modelInput').value.trim() || 'MiniMax-M2.7';

  localStorage.setItem('dbs-config', JSON.stringify(config));
  updateStatus();
  closeSettings();
}

function updateStatus() {
  const dot = document.getElementById('statusDot');
  if (config.apiKey) {
    dot.classList.add('connected');
  } else {
    dot.classList.remove('connected');
  }
}

// Close modal on overlay click
document.getElementById('settingsModal').addEventListener('click', function(e) {
  if (e.target === this) closeSettings();
});
