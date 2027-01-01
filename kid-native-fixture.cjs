'use strict';
const fs=require('node:fs'),https=require('node:https'),path=require('node:path');
const dir=process.argv[2],server=https.createServer({key:fs.readFileSync(path.join(dir,'fixture.key')),cert:fs.readFileSync(path.join(dir,'fixture.crt'))},(req,res)=>{
 fs.appendFileSync(path.join(dir,'hits.txt'),req.headers.host+' '+req.url+'\n');
 if(req.url==='/download'){res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename=kinded-test-download.txt'});res.end('fixture only');return}
 res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><html><body><h1>KINDED_NATIVE_POLICY_FIXTURE</h1><a id="download" href="/download" download>Download fixture</a></body></html>');
});
server.listen(0,'127.0.0.1',()=>fs.writeFileSync(path.join(dir,'port.txt'),String(server.address().port)));
