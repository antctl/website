// A made-up shop's status page behind a login (user demo, password demo-pass), and /notes, which wants a key.
// node tools/demo/status-page.mjs : http://localhost:4180, for scenes/browser.mjs.
import http from 'node:http'; 
const page=(b)=>`<!doctype html><title>Shop status</title><h1>Shop status</h1>${b}`;
http.createServer((q,r)=>{ let body=''; q.on('data',d=>body+=d); q.on('end',()=>{
 const inn=/shop_login=yes/.test(q.headers.cookie??''); const u=new URL(q.url,'http://localhost');
 const html=(c,b,h={})=>{r.writeHead(c,{'content-type':'text/html',...h});r.end(page(b));};
 if(u.pathname==='/login'&&q.method==='POST'){ const f=new URLSearchParams(body); if(f.get('user')==='demo'&&f.get('password')==='demo-pass') return html(303,'',{'set-cookie':'shop_login=yes; Path=/; Max-Age=2592000; HttpOnly',location:'/'}); return html(401,'Wrong'); }
 if(u.pathname==='/login') return html(200,'<form method=post><label>User <input name=user></label><label>Password <input name=password type=password></label><button>Log in</button></form>');
 if(u.pathname==='/notes'&&q.method==='POST'){ const ok=q.headers['x-shop-key']==='demo-key-7f3a91c2'; r.writeHead(ok?201:401,{'content-type':'application/json'}); return r.end(ok?'{"saved":true,"id":17}':'{"error":"no key"}'); }
 if(!inn) return html(303,'',{location:'/login'});
 html(200,'<p>Logged in as demo</p><table><tr><th>Service<th>State<th>Last run</tr><tr><td>Checkout<td>OK<td>06:58</tr><tr><td>Emails<td>OK<td>06:59</tr><tr><td>Nightly backup<td>FAILED: disk full<td>02:10</tr></table>');
});}).listen(4180,'127.0.0.1',()=>console.log('page ready'));
