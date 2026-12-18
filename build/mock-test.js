// 生成带 SDK mock 的测试副本（仅本地验证云端分支，不参与发布）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
let h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const mock = `<script>
window.__calls=[];function log(){__calls.push([].slice.call(arguments));document.documentElement.setAttribute('data-calls',JSON.stringify(__calls));}
window.ImmaeAccount={
 setGameState:function(s){log(['state',s]);},
 requestGameToken:function(){log(['token']);return Promise.resolve('TK1');},
 ensureAccount:function(){log(['ensure']);return Promise.resolve({username:'小明#123456'});},
 listBoards:function(o){log(['boards',o.game]);return Promise.resolve({boards:[{board_id:'quiz6-arena:main:grade:all',display_fields:['score','level']}]});},
 listBoard:function(o){log(['listBoard',o.board]);return Promise.resolve({list:[{username:'小明#123456',metrics:{score:1200,level:8}}]});},
 submitBoard:function(o){log(['submitBoard',o.board,JSON.stringify(o.metrics),o.gameToken,o.version]);return Promise.resolve({ok:true,accepted:true});},
 submitScore:function(g,s,t){log(['submitScore',g,s,t]);return Promise.resolve({ok:true});},
 getLastError:function(){return null;}
};
</script>`;
h = h.replace(/<script>\r?\n\(function\(\)\{/, mock + '\n<script>\n(function(){');
fs.writeFileSync(path.join(ROOT, '_t_sdk.html'), h, 'utf8');
console.log('ok, mock injected:', h.includes('window.__calls'));


