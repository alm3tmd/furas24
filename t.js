/* إحصاءات زيارات فرص عقارية — عدّادات مجمّعة فقط، بدون أي بيانات شخصية */
(function(){
if(/[?&]frame=1/.test(location.search))return;
var A='https://abacus.jasoncameron.dev/hit/furas24net/';
function h(s){var x=5381;for(var i=0;i<s.length;i++)x=((x*33)^s.charCodeAt(i))>>>0;return x.toString(36)}
function hit(k){try{fetch(A+k,{keepalive:true}).catch(function(){})}catch(e){}}
var p=decodeURIComponent(location.pathname).replace(/index\.html$/,'');
hit('pg-'+h(p));
var first=true;try{if(sessionStorage.getItem('furas_s'))first=false;else sessionStorage.setItem('furas_s','1')}catch(e){}
if(!first)return;
var d=new Date(),day=d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2);
hit('d-'+day);
var r=(document.referrer||'').toLowerCase(),u=(new URLSearchParams(location.search).get('utm_source')||'').toLowerCase(),s='direct';
var M=[['google','google'],['bing','bing'],['yandex','yandex'],['duckduckgo','duckduckgo'],['yahoo','yahoo'],['whatsapp','whatsapp'],['wa.me','whatsapp'],['t.co','x'],['twitter','x'],['x.com','x'],['snapchat','snapchat'],['instagram','instagram'],['facebook','facebook'],['tiktok','tiktok'],['linkedin','linkedin'],['aqar','aqar']];
var src=u||r;if(src&&src.indexOf('furas24.net')<0){s='other';for(var i=0;i<M.length;i++)if(src.indexOf(M[i][0])>=0){s=M[i][1];break}}
hit('src-'+s);
hit('dev-'+(/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop'));
hit('h-'+('0'+d.getHours()).slice(-2));
var ua=navigator.userAgent,os=/iPhone/.test(ua)?'iphone':/iPad/.test(ua)?'ipad':/Android/.test(ua)?(/Mobi/.test(ua)?'android':'androidtab'):/Windows/.test(ua)?'windows':/Mac OS X|Macintosh/.test(ua)?'mac':'other';
hit('os-'+os);
var b=/Edg\//.test(ua)?'edge':/SamsungBrowser/.test(ua)?'samsung':/CriOS|Chrome\//.test(ua)?'chrome':/Safari\//.test(ua)?'safari':/Firefox|FxiOS/.test(ua)?'firefox':'other';
hit('br-'+b);
})();
