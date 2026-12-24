var app=require('app'),BW=require('browser-window'),fs=require('fs');
var url=process.env.URL_T,passos=JSON.parse(process.env.PASSOS||'[]'),nome=process.env.NOME||'t';
app.commandLine.appendSwitch('ignore-gpu-blacklist');
app.on('ready',function(){
 var w=new BW({width:1920,height:1080,show:true,frame:false,'use-content-size':true,'node-integration':false,preload:__dirname+'/pre.js','web-preferences':{'web-security':false}});
 w.webContents.on('console-message',function(e,l,m){console.log('  ['+l+'] '+String(m).slice(0,500))});
 w.webContents.on('crashed',function(){console.log('CRASH');app.quit()});
 var foi=0;setTimeout(function(){if(foi)return;foi=1;var i=0;(function prox(){ if(i>=passos.length)return app.quit(); var p=passos[i++];
  if(p.js)w.webContents.executeJavaScript('try{'+p.js+'}catch(e){console.log("ERR-TESTE "+e.message)}');
  if(p.key)w.webContents.executeJavaScript('(function(){var k='+p.key+';["keydown","keyup"].forEach(function(t){var e=document.createEvent("Event");e.initEvent(t,true,true);e.keyCode=k;e.which=k;(document.activeElement||document.body).dispatchEvent(e)})})()');
  setTimeout(function(){ if(p.shot)require('child_process').exec('env -u LD_LIBRARY_PATH ffmpeg -y -loglevel error -f x11grab -video_size 1920x1080 -i $DISPLAY -frames:v 1 '+process.env.OUT+'/'+nome+'-'+p.shot+'.png',function(e,o,r){if(e)console.log('SHOT '+r);prox()}); else prox();},p.t||500);
 })()},3000);
 w.webContents.setUserAgent('Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/38.0.2125.122 Safari/537.36 WebAppManager');w.loadUrl(url);
});
