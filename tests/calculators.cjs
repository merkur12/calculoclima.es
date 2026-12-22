// Run the published inline calculator against its real HTML controls, without ads/analytics.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function fixture(){
 const dom=new JSDOM(source,{url:'https://calculoclima.es/',runScripts:'outside-only'}),w=dom.window,d=w.document;
 Object.defineProperty(w.HTMLElement.prototype,'innerText',{get(){return this.textContent},set(v){this.textContent=String(v)}});
 w.HTMLElement.prototype.scrollIntoView=function(){};w.cevrimaModuDegistir=()=>{};
 const engine=[...d.querySelectorAll('script:not([src])')].find(s=>s.textContent.includes('function hesaplaIsitma()'));
 w.eval(engine.textContent);w.onload=null;w.initYonSelects();w.yapiTipiDegisti();
 return {w,d,close:()=>w.close()};
}
function set(d,values){for(const [id,v]of Object.entries(values)){const el=d.getElementById(id);assert.ok(el,id);el.value=String(v);assert.equal(el.value,String(v),id);}}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,`${x} != ${y}`);
const heatBase={sehirIsitma:'Madrid',netAlanIsitma:100,tavanIsitma:2.8,kisiIsitma:4,yalitimIsitma:'cok_iyi',cepheSayisi:2,sicakSuVarmi:'hayir',katKonumIsitma:'Planta intermedia',isiticiCihazTuru:'isipompasi'};
function heat(f,values={}){
 set(f.d,{yapiTipi:values.yapiTipi||'daire'});f.w.yapiTipiDegisti();
 const roof=values.yapiTipi==='villa_egimli'?'Última planta - Cubierta inclinada':['villa_teras','dubleks'].includes(values.yapiTipi)?'Última planta - Cubierta plana':'Planta intermedia';
 set(f.d,{...heatBase,katKonumIsitma:roof,...values});f.w.hesaplaIsitma();return f.w.sonIsitma;
}
const quickBase={pratikSehir:'Valencia',pratikAlan:30,pratikDuvarOlcusu:6,pratikYukseklik:2.8,pratikYalitim:'standart',pratikKisi:3,pratikYon:'Sur',pratikPencereYon:'Sur',pratikCephe:'1',pratikIkinciYon:'Ninguna',pratikCamOrani:'0.25',pratikCamTipi:'PVC - Doble vidrio',pratikKatKonum:'Planta intermedia',pratikFonksiyon:'Vivienda',pratikIcDuvar:'',pratikCamAlani:'',pratikIkinciDuvar:''};
function quick(f,values={}){set(f.d,{...quickBase,...values});f.w.hesaplaPratik();return f.w.sonPratikSogutma;}
const detailBase={sehir:'Valencia',yalitim:'standart',mahalFonksiyon:'Vivienda',katKonum:'Planta intermedia',camTipi:'PVC - Doble vidrio',mahalAlani:30,katYuksekligi:2.8,insanSayisi:3,en_Ic:16,dd_1_yon:'Sur',dd_1_en:6,p1_yon:'Sur',p1_en:2.8,p1_boy:1.5,mekanikHavalandirma:'yok',bilinenHavalandirmaDebisi:'',ekCihaz1:'yok',ekCihaz2:'yok',dukkanDolap:'yok'};
function detail(f,values={}){set(f.d,{...detailBase,...values});f.w.hesaplaTS825();return f.w.sonDetaySogutma;}
function rejected(f,result){assert.equal(result,null);assert.equal(f.d.getElementById('lblWatt').textContent,'—');assert.equal(f.d.getElementById('lblBTU').textContent,'—');assert.ok(!/kW.*—|split mural|BTU\/H/.test(f.d.getElementById('lblOnerilenSegment').textContent));assert.ok(f.d.getElementById('guiaEquiposResultado').hidden);assert.ok(f.d.getElementById('boylerRaporu').classList.contains('hidden'));}
const scenarios=[
 ['Madrid intermediate',{},3450],
 ['Madrid insulated flat roof',{katKonumIsitma:'Última planta - Cubierta plana'},3450+100*.22*20.7],
 ['Burgos insulated flat roof',{sehirIsitma:'Burgos',katKonumIsitma:'Última planta - Cubierta plana'},4200+100*.19*25.2],
 ['Madrid old flat roof',{yalitimIsitma:'zayif',katKonumIsitma:'Última planta - Cubierta plana'},100*100*20.7/21+100*1.8*20.7],
 ['Canary climate',{sehirIsitma:'Las Palmas de Gran Canaria'},100*35*6.6/21],
 ['Exposed floor',{katKonumIsitma:'Primera planta - Abierta debajo'},3450+100*.27*20.7],
 ['Ventilated pitched roof',{katKonumIsitma:'Última planta - Cubierta inclinada'},3450+100*.22*.79*20.7],
 ['Duplex roof once',{yapiTipi:'dubleks',alanZeminKat:50,alanBirinciKat:50,katKonumIsitma:'Última planta - Cubierta plana'},3450+50*.22*20.7]
];
for(const gen of ['yogusmali','elektrikli','isipompasi']){
 for(const [name,input,expected]of scenarios)test(`${gen}: ${name}`,()=>{const f=fixture();try{const r=heat(f,{...input,isiticiCihazTuru:gen});assert.ok(r);near(r.mahalIsitmaW,expected);near(r.toplamKw,expected/1000);assert.ok((r.cihazOnerisi.kapasite||Math.ceil(r.toplamKw))>=r.toplamKw);}finally{f.close();}});
 for(const [name,input]of Object.entries({negativeHeight:{tavanIsitma:-2.8},zeroHeight:{tavanIsitma:0},blankHeight:{tavanIsitma:''},negativePeople:{kisiIsitma:-2},fractionalPeople:{kisiIsitma:2.5},blankPeople:{kisiIsitma:''},zeroArea:{netAlanIsitma:0},largeArea:{netAlanIsitma:1001}}))test(`${gen}: rejects ${name} after success`,()=>{const f=fixture();try{assert.ok(heat(f));rejected(f,heat(f,{...input,isiticiCihazTuru:gen}));}finally{f.close();}});
}
test('Chalet uses actual roof and ground footprints once',()=>{const f=fixture();try{const r=heat(f,{yapiTipi:'villa_teras',alanZeminKat:60,alanBirinciKat:40});near(r.qTerasCati,40*.22*20.7);near(r.qZeminDoseme,60*.48*(21-r.villaZeminKaybi.toprakT));near(r.mahalIsitmaW,r.tabanYuk+r.qTerasCati+r.qZeminDoseme);}finally{f.close();}});
test('Single-storey detached home includes both roof and ground',()=>{const f=fixture();try{const r=heat(f,{yapiTipi:'mustakil'});near(r.qTerasCati,100*.22*20.7);assert.ok(r.qZeminDoseme>0);assert.equal(r.catiAlani,100);}finally{f.close();}});
test('One-storey chalet roof uses lower footprint when upper floor is zero',()=>{const f=fixture();try{const r=heat(f,{yapiTipi:'villa_teras',alanZeminKat:100,alanBirinciKat:0});near(r.qTerasCati,100*.22*20.7);}finally{f.close();}});
test('Multi-storey inconsistent sum is rejected',()=>{const f=fixture();try{rejected(f,heat(f,{yapiTipi:'villa_teras',alanZeminKat:80,alanBirinciKat:60}));}finally{f.close();}});
test('ACS reserve is separate, optional and does not change heating loss',()=>{const f=fixture();try{const a=heat(f),b=heat(f,{sicakSuVarmi:'evet'});near(a.mahalIsitmaW,b.mahalIsitmaW);near(b.sicakSuEkW,3400);near(b.toplamKw,6.85);}finally{f.close();}});
test('All 52 cities and insulation profiles: finite, positive and ordered roof loss',()=>{const f=fixture();try{const cities=[...f.d.getElementById('sehirIsitma').options].map(o=>o.value);assert.equal(cities.length,52);for(const city of cities){let previous=0;for(const insulation of ['cok_iyi','standart','zayif']){const r=heat(f,{sehirIsitma:city,yalitimIsitma:insulation,katKonumIsitma:'Última planta - Cubierta plana'});assert.ok(r,city);assert.ok(Number.isFinite(r.toplamKw)&&r.toplamKw>previous,city);assert.ok(r.qTerasCati>0);previous=r.toplamKw;}}}finally{f.close();}});
const quickCases=[
 ['baseline',{},2399.312869736863],
 ['60% glazing',{pratikCamOrani:'0.60'},4321.108740701321],
 ['zero glass',{pratikCamAlani:0}],
 ['two facades',{pratikCephe:'2',pratikIkinciYon:'Oeste'}],
 ['hot old top floor',{pratikSehir:'Sevilla',pratikYalitim:'zayif',pratikKatKonum:'Última planta - Cubierta plana'}],
 ['cool insulated',{pratikSehir:'A Coruña',pratikYalitim:'cok_iyi',pratikCamOrani:'0.15'}],
 ['office outdoor air',{pratikFonksiyon:'Oficina',pratikKisi:8}],
 ['shop refrigerator',{pratikFonksiyon:'Comercio',pratikKisi:10,pratikDolap:'ic'}]
];
for(const [name,input,expected]of quickCases)test('Quick cooling: '+name,()=>{const f=fixture();try{const r=quick(f,input);assert.ok(r,name);assert.ok(Number.isFinite(r.toplamWatt)&&r.toplamWatt>0);if(expected&&name==='baseline')near(r.toplamWatt,expected);if(input.pratikCamAlani===0){near(r.toplamCamAlani,0);near(r.qSolarCam,0);assert.equal(f.d.getElementById('pratikCamAlani').value,'0');assert.ok(r.toplamWatt<1100);}}finally{f.close();}});
for(const [name,input]of Object.entries({negativePeople:{pratikKisi:-20},blankPeople:{pratikKisi:''},fractionalPeople:{pratikKisi:2.5},areaOverLimit:{pratikAlan:600},negativeArea:{pratikAlan:-10},blankArea:{pratikAlan:''},zeroHeight:{pratikYukseklik:0},negativeGlass:{pratikCamAlani:-1},glassOverFacade:{pratikCamAlani:100},negativeSecondWidth:{pratikCephe:'2',pratikIkinciYon:'Oeste',pratikIkinciDuvar:-1},negativePartitions:{pratikIcDuvar:-1},missingSecondDirection:{pratikCephe:'2',pratikIkinciYon:'Ninguna'},duplicateDirection:{pratikCephe:'2',pratikIkinciYon:'Sur'}}))test('Quick cooling rejects '+name,()=>{const f=fixture();try{assert.ok(quick(f));rejected(f,quick(f,input));}finally{f.close();}});
test('Zero glass works with two facades and resets to automatic when empty',()=>{const f=fixture();try{const r=quick(f,{pratikCephe:'2',pratikIkinciYon:'Oeste',pratikCamAlani:0});near(r.toplamCamAlani,0);const auto=quick(f);near(auto.toplamCamAlani,4.2);}finally{f.close();}});
test('Equivalent quick/detail geometry returns the same heat balance',()=>{const f=fixture();try{const q=quick(f),d=detail(f);near(q.toplamWatt,d.toplamWatt);}finally{f.close();}});
for(const [name,input]of Object.entries({baseline:{},hotTop:{sehir:'Sevilla',yalitim:'zayif',katKonum:'Última planta - Cubierta plana'},coolCity:{sehir:'A Coruña'},office:{mahalFonksiyon:'Oficina',insanSayisi:8,mekanikHavalandirma:'var',bilinenHavalandirmaDebisi:360},sensibleRecovery:{mahalFonksiyon:'Oficina',insanSayisi:8,mekanikHavalandirma:'var_duyulur',bilinenHavalandirmaDebisi:360},enthalpicRecovery:{mahalFonksiyon:'Oficina',insanSayisi:8,mekanikHavalandirma:'var_entalpik',bilinenHavalandirmaDebisi:360},shop:{mahalFonksiyon:'Comercio',insanSayisi:10,dukkanDolap:'ic'},gym:{mahalFonksiyon:'Gimnasio',insanSayisi:10,mekanikHavalandirma:'var'}}))test('Detailed cooling: '+name,()=>{const f=fixture();try{const r=detail(f,input);assert.ok(r);assert.ok(r.toplamWatt>0);near(r.toplamWatt,(r.qDuyulur+r.qGizli)*1.05);}finally{f.close();}});
for(const [name,input]of Object.entries({negativePeople:{insanSayisi:-20},negativeWindow:{p1_en:-2.8},windowTooTall:{p1_boy:3},negativeHeight:{katYuksekligi:-2.8},blankHeight:{katYuksekligi:''},blankPeople:{insanSayisi:''},negativePartitions:{en_Ic:-1},negativeFacade:{dd_1_en:-2},areaOverLimit:{mahalAlani:600},excessGlazing:{p1_en:20}}))test('Detailed cooling rejects '+name,()=>{const f=fixture();try{assert.ok(detail(f));rejected(f,detail(f,input));}finally{f.close();}});
test('Cooling exposed-floor U follows insulation rather than 2.40',()=>{const f=fixture();try{const r=quick(f,{pratikYalitim:'cok_iyi',pratikKatKonum:'Primera planta - Abierta debajo'});near(r.uDoseme,.38);near(r.qAltDoseme,30*.38*6.3);}finally{f.close();}});
test('Public worked example keeps one facade and its 4.321 kW result',()=>{assert.match(source,/pratikYon: 'Sur', pratikPencereYon: 'Sur', pratikCephe: '1'/);const f=fixture();try{const r=quick(f,{pratikCamOrani:'0.60'});assert.equal(Math.round(r.toplamWatt),4321);}finally{f.close();}});
