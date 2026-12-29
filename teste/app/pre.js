// Roda antes do app: registra erros e prepara os dados de exemplo.
window.addEventListener('error',function(e){console.log('ERRO '+(e.message||('recurso '+((e.target||{}).src||(e.target||{}).href)))+' @'+(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno+' '+((e.error&&e.error.stack)||'').split('\n').slice(1,3).join('|').slice(0,300));},true);
window.addEventListener('unhandledrejection',function(e){console.log('REJ '+e.reason)});
var M='http://localhost:8765/mock/',fs=require('fs'),ls=localStorage;
function semear(k,v){ if(!ls.getItem(k))ls.setItem(k,typeof v==='string'?v:JSON.stringify(v)); }
var direto=location.search.indexOf('direto')>=0;
semear('saimo_tv_prefs',{urlFilmes:M,urlCanais:M,abrirEm:direto?'canal':'inicio',ultimoCanal:direto?'Canal 140':''});
semear('saimo_tv_cached_destaques',fs.readFileSync(__dirname+'/../mock/destaques.json','utf8'));
if(location.search.indexOf('melhorias')>=0){
  // último canal = 140, fora dos 100 que o app guarda
  semear('saimo_tv_ultimo_canal','Canal 140');
  // histórico: 7 é o mais usado, 120 vem depois, 130 só tocou antes de existir a contagem
  if(location.search.indexOf('historico')>=0)semear('saimo_tv_canais_usados',{'Canal 120':{n:5,t:1},'Canal 7':{n:9,t:2},'Canal 130':{n:0,t:3}});
  var cs=[];for(var i=1;i<=100;i++){var u=i===3?M+'filme.webm':'http://mock.invalid/stream'+i+'.m3u8',n=i===1?'Band':'Canal '+i;cs.push({id:'c'+i,name:n,number:i,category:'TV Aberta',logo:'',variants:[{url:u,name:'Fonte 1'}],sources:[u]});}
  semear('saimo_tv_cached_channels',cs);
  semear('saimo_addons_v1',[{id:'teste',baseUrl:M+'addon',manifestUrl:M+'addon/manifest.json',queryString:'',enabled:true,order:0,addedAt:1,manifest:{id:'teste',name:'Teste',version:'1.0.0',types:['movie','series'],idPrefixes:['tt'],resources:['stream'],catalogs:[]}}]);
}
var abrir=XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open=function(m,u){
  if(/api\.github\.com/.test(u))console.log('PEDIU ATUALIZACAO');
  if(/themoviedb/.test(u))arguments[1]=M+'tmdb.json';
  else if(/opensubtitles/.test(u))arguments[1]=M+'legendas.json';
  this.__lenta=(direto||location.search.indexOf('lenta')>=0)&&/catalogo\.txt/.test(u);
  return abrir.apply(this,arguments);
};
// no teste "direto" a lista completa demora 6 s, como numa TV lenta
var enviar=XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.send=function(b){ var x=this; if(x.__lenta){setTimeout(function(){enviar.call(x,b)},6000);return} return enviar.call(x,b); };
