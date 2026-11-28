const fs = require('fs');
const path = require('path');

const targetPaths = [
  '/tmp/dsh-login-inspect/package/dist/index.js',
  '/usr/local/lib/node_modules/@islibaodong/dsh-login/dist/index.js',
  path.join(process.env.DSH_HOME || '/data/.dsh', 'profiles/web/node_modules/@islibaodong/dsh-login/dist/index.js')
];

const replacements = [
  ['<html lang="zh-CN">', '<html lang="en">'],
  [
    '\\u591A\\u7528\\u6237\\u767B\\u5F55\\u7F51\\u5173\\uFF0C\\u800C\\u8FD9\\u9053\\u95E8\\u672C\\u8EAB\\u4E5F\\u662F\\u4E00\\u4E2A\\u63D2\\u4EF6\\u3002',
    'Multi-user login gateway, built as a native plugin.'
  ],
  [
    'DSH \\u7684 Web GUI \\u6309\\u300C\\u5355\\u7528\\u6237\\u3001localhost\\u300D\\u8BBE\\u8BA1\\u2014\\u2014\\u4E00\\u65E6\\u66B4\\u9732\\u5230\\u7F51\\u7EDC\\uFF0C\\u4EFB\\u4F55\\u4EBA\\u90FD\\u80FD\\u6253\\u5F00\\u5B83\\u3002dsh-login \\u52A0\\u4E00\\u9053\\u767B\\u5F55\\u5899\\uFF0C\\u628A\\u5B83\\u53D8\\u6210\\u5B89\\u5168\\u7684\\u591A\\u7528\\u6237\\u90E8\\u7F72\\u3002',
    'DSH Web GUI is designed for single-user localhost — once exposed to a network, anyone can access it. dsh-login adds an authentication wall, transforming it into a secure multi-user deployment.'
  ],
  [
    '<b>\\u767B\\u5F55\\u5899</b><span>\\u9875\\u9762\\u3001\\u9759\\u6001\\u8D44\\u6E90\\u3001API \\u4E0E WebSocket \\u5168\\u90E8\\u8981\\u6C42\\u6709\\u6548\\u4F1A\\u8BDD\\uFF0C\\u672A\\u767B\\u5F55\\u4E00\\u5F8B\\u56DE\\u5230\\u8FD9\\u9053\\u95E8</span>',
    '<b>Auth Wall</b><span>Pages, static assets, APIs, and WebSockets require a valid session; unauthenticated requests return here</span>'
  ],
  [
    '<b>\\u4F1A\\u8BDD\\u9694\\u79BB</b><span>\\u666E\\u901A\\u7528\\u6237\\u53EA\\u770B\\u5230\\u81EA\\u5DF1\\u7684\\u5BF9\\u8BDD\\u3001\\u5B50\\u4EE3\\u7406\\u4E0E\\u5DE5\\u4F5C\\u533A\\uFF1B\\u51ED\\u636E\\u3001\\u5BBF\\u4E3B\\u8BBE\\u7F6E\\u7B49\\u7BA1\\u7406\\u57DF\\u6574\\u4F53\\u7981\\u7528</span>',
    '<b>Session Isolation</b><span>Users only access their own chats, subagents, and workspaces; credentials and host settings are disabled for non-admins</span>'
  ],
  [
    '<b>\\u7528\\u6237\\u7BA1\\u7406</b><span>\\u7BA1\\u7406\\u5458\\u5728 \\u8BBE\\u7F6E \\u2192 \\u7528\\u6237\\u7BA1\\u7406 \\u65B0\\u5EFA\\u3001\\u91CD\\u7F6E\\u5BC6\\u7801\\u3001\\u7981\\u7528\\u3001\\u5220\\u9664\\uFF0C\\u64CD\\u4F5C\\u7ACB\\u5373\\u540A\\u9500\\u8BE5\\u7528\\u6237\\u7684\\u4F1A\\u8BDD</span>',
    '<b>User Management</b><span>Admins manage accounts in Settings → Users (create, reset password, disable, delete), immediately revoking active sessions</span>'
  ],
  [
    '<b>\\u8FDC\\u7A0B\\u53CB\\u597D</b><span>frp\\u3001\\u96A7\\u9053\\u6216\\u5C40\\u57DF\\u7F51\\u8BBF\\u95EE\\uFF0C\\u767B\\u5F55\\u4E00\\u6B21\\u5373\\u81EA\\u52A8\\u4FE1\\u4EFB\\u4E3B\\u673A\\uFF0C\\u65E0\\u9700\\u624B\\u52A8\\u6539\\u914D\\u7F6E</span>',
    '<b>Remote Friendly</b><span>Access via reverse proxy, tunnel, or LAN; automatically trusts host on login without manual configuration</span>'
  ],
  [
    '\\u5BC6\\u7801\\u4EE5 scrypt \\u54C8\\u5E0C\\u5B58\\u50A8\\uFF0C\\u4F1A\\u8BDD Cookie \\u4E3A HttpOnly\\uFF0C\\u91CD\\u542F\\u540E\\u767B\\u5F55\\u4F9D\\u7136\\u6709\\u6548\\u3002',
    'Passwords are stored using scrypt hashing, session cookies are HttpOnly, and logins persist across restarts.'
  ],
  [
    'dsh-login \\u5DF2\\u52A0\\u8F7D',
    'dsh-login loaded'
  ],

  // Login page
  ['title: "DSH \\u767B\\u5F55"', 'title: "DSH Login"'],
  ['heading: "\\u767B\\u5F55 DSH"', 'heading: "Sign in to DSH"'],
  [
    'subtitle: "\\u591A\\u7528\\u6237\\u7F51\\u5173\\uFF1A\\u6BCF\\u4EBA\\u72EC\\u7ACB\\u4F1A\\u8BDD\\uFF0C\\u6743\\u9650\\u5404\\u5F52\\u5176\\u4F4D\\u3002"',
    'subtitle: "Multi-user gateway: isolated sessions and role-based permissions."'
  ],
  ['placeholder="\\u7528\\u6237\\u540D"', 'placeholder="Username"'],
  ['placeholder="\\u5BC6\\u7801"', 'placeholder="Password"'],
  ['id="submit">\\u767B\\u5F55</button>', 'id="submit">Sign in</button>'],
  ["submit.textContent = '\\u9A8C\\u8BC1\\u4E2D\\u2026';", "submit.textContent = 'Verifying...';"],
  ["error.textContent = '\\u7528\\u6237\\u540D\\u6216\\u5BC6\\u7801\\u9519\\u8BEF';", "error.textContent = 'Invalid username or password';"],
  ["error.textContent = '\\u8BF7\\u6C42\\u65E0\\u6548';", "error.textContent = 'Invalid request';"],
  [
    "error.textContent = '\\u5C1A\\u672A\\u521B\\u5EFA\\u4EFB\\u4F55\\u7528\\u6237\\uFF0C\\u8BF7\\u5237\\u65B0\\u9875\\u9762\\u5B8C\\u6210\\u521D\\u59CB\\u5316';",
    "error.textContent = 'No accounts exist yet. Please refresh the page to complete initialization.';"
  ],
  ["error.textContent = '\\u672A\\u77E5\\u9519\\u8BEF';", "error.textContent = 'Unknown error';"],
  ["error.textContent = '\\u7F51\\u7EDC\\u9519\\u8BEF\\uFF0C\\u8BF7\\u91CD\\u8BD5';", "error.textContent = 'Network error, please try again';"],
  ["submit.textContent = '\\u767B\\u5F55';", "submit.textContent = 'Sign in';"],

  // Setup page
  ['title: "DSH \\u521D\\u59CB\\u5316"', 'title: "DSH Setup"'],
  ['heading: "\\u521D\\u59CB\\u5316 DSH"', 'heading: "Setup DSH"'],
  [
    'subtitle: "\\u521B\\u5EFA\\u7B2C\\u4E00\\u4E2A\\u8D26\\u6237\\uFF0C\\u5B83\\u5C06\\u81EA\\u52A8\\u6210\\u4E3A\\u7BA1\\u7406\\u5458\\u3002"',
    'subtitle: "Create the first account. It will automatically become the administrator."'
  ],
  ['placeholder="\\u8BBE\\u7F6E\\u5BC6\\u7801"', 'placeholder="Password"'],
  ['placeholder="\\u786E\\u8BA4\\u5BC6\\u7801"', 'placeholder="Confirm Password"'],
  ['id="submit">\\u521B\\u5EFA\\u8D26\\u6237</button>', 'id="submit">Create Account</button>'],
  ["error.textContent = '\\u7528\\u6237\\u540D\\u4E0D\\u80FD\\u4E3A\\u7A7A';", "error.textContent = 'Username cannot be empty';"],
  ["error.textContent = '\\u5BC6\\u7801\\u4E0D\\u80FD\\u4E3A\\u7A7A';", "error.textContent = 'Password cannot be empty';"],
  ["error.textContent = '\\u4E24\\u6B21\\u8F93\\u5165\\u7684\\u5BC6\\u7801\\u4E0D\\u4E00\\u81F4';", "error.textContent = 'Passwords do not match';"],
  ["submit.textContent = '\\u521B\\u5EFA\\u4E2D\\u2026';", "submit.textContent = 'Creating...';"],
  ["error.textContent = '\\u521D\\u59CB\\u5316\\u5DF2\\u5B8C\\u6210\\uFF0C\\u8BF7\\u76F4\\u63A5\\u767B\\u5F55';", "error.textContent = 'Setup is already complete. Please sign in directly.';"],
  [
    "error.textContent = '\\u8BF7\\u6C42\\u65E0\\u6548\\uFF08\\u7528\\u6237\\u540D\\u9650\\u5B57\\u6BCD\\u3001\\u6570\\u5B57\\u3001\\u4E0B\\u5212\\u7EBF\\u548C\\u8FDE\\u5B57\\u7B26\\uFF0C\\u6700\\u957F 32 \\u4F4D\\uFF09';",
    "error.textContent = 'Invalid request (letters, numbers, underscores and hyphens only, max 32 chars)';"
  ],
  ["submit.textContent = '\\u521B\\u5EFA\\u8D26\\u6237';", "submit.textContent = 'Create Account';"]
];

function patchFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return false;
  }
  let content = fs.readFileSync(filePath, 'utf8');
  let count = 0;
  for (const [from, to] of replacements) {
    if (content.includes(from)) {
      content = content.replaceAll(from, to);
      count++;
    }
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Patched ${filePath}: ${count} replacements applied.`);
  return true;
}

let anyPatched = false;
for (const p of targetPaths) {
  if (patchFile(p)) {
    anyPatched = true;
  }
}

if (!anyPatched) {
  console.log('No files found to patch.');
}
