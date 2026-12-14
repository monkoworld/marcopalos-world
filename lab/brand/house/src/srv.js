const http=require('http'),fs=require('fs'),path=require('path');const R='/home/claude/marcopalos-world';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4','.m4a':'audio/mp4','.svg':'image/svg+xml','.woff2':'font/woff2'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/marcopalos-world'))u=u.slice(17);let f=path.join(R,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
if(!fs.existsSync(f)){r.writeHead(404);return r.end()}const st=fs.statSync(f),ty=T[path.extname(f)]||'application/octet-stream';const rg=q.headers.range;
if(rg){const m=/bytes=(\d*)-(\d*)/.exec(rg);let a=m[1]?+m[1]:0,b=m[2]?+m[2]:st.size-1;r.writeHead(206,{'Content-Type':ty,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(r)}
else{r.writeHead(200,{'Content-Type':ty,'Content-Length':st.size,'Accept-Ranges':'bytes'});fs.createReadStream(f).pipe(r)}}).listen(8766);
