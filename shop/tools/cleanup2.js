// 删除被取代的诊断脚本
const fs = require('fs');
const path = require('path');
const DIR = String.raw`C:\Users\64549\.minimax\大健康公司\shop\tools`;
const p = path.join(DIR, 'sync_local_to_remote.js');
if (fs.existsSync(p)) { fs.rmSync(p); console.log('已删除 sync_local_to_remote.js'); }
