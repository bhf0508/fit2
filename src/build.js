/* QNX Fit v2 · 单文件构建脚本
 * 用法: node build.js
 * 作用: 按固定顺序拼接 src/ 下的分块，产出 dist/index.html
 */
'use strict';
var fs = require('fs');
var path = require('path');

var SRC = __dirname;
var OUT_DIR = path.join(SRC, '..', 'dist');
var OUT = path.join(OUT_DIR, 'index.html');

var PARTS = [
  '00_head.html',
  '10_data.js',
  '20_engine.js',
  '30_store.js',
  '31_shell.js',
  '32_ui_onboard.js',
  '33_ui_today.js',
  '34_ui_pages.js',
  '40_boot.js',
  '99_tail.html'
];

function build() {
  var chunks = [];
  var total = 0;
  var missing = [];

  for (var i = 0; i < PARTS.length; i++) {
    var f = path.join(SRC, PARTS[i]);
    if (!fs.existsSync(f)) { missing.push(PARTS[i]); continue; }
    var txt = fs.readFileSync(f, 'utf8');
    // 统一换行，避免 CRLF 混入 JS 字符串
    txt = txt.replace(/\r\n/g, '\n');
    // HTML 片段不能加 JS 注释前缀，否则会被当正文渲染
    var isHtml = /\.html$/i.test(PARTS[i]);
    var chunk = isHtml ? txt : ('/* ===== ' + PARTS[i] + ' ===== */\n' + txt);
    chunks.push(chunk);
    total += Buffer.byteLength(txt, 'utf8');
    console.log('  + ' + PARTS[i] + '  ' + Buffer.byteLength(txt, 'utf8') + ' B');
  }

  if (missing.length) {
    console.error('取消构建，缺失文件: ' + missing.join(', '));
    process.exit(1);
  }

  var html = chunks.join('\n');

  // 简单护栏：拼接结果必须首尾闭合
  if (!/<!doctype html>/i.test(html)) {
    console.error('构建结果缺少 doctype');
    process.exit(1);
  }
  if (html.indexOf('</html>') < 0) {
    console.error('构建结果缺少 </html>');
    process.exit(1);
  }
  var openScript = (html.match(/<script>/g) || []).length;
  var closeScript = (html.match(/<\/script>/g) || []).length;
  if (openScript !== closeScript) {
    console.error('script 标签不配对: ' + openScript + ' / ' + closeScript);
    process.exit(1);
  }

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT, html, 'utf8');

  var bytes = Buffer.byteLength(html, 'utf8');
  console.log('---');
  console.log('构建完成: ' + OUT);
  console.log('大小: ' + bytes + ' 字节  (源码合计 ' + total + ')  行数: ' + html.split('\n').length);
}

build();
