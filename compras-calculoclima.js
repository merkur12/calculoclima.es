/* Calculoclima — merchant comparisons based on calculated requirements.
   Only direct, non-affiliate search/category/reference links. No live price feed. */
(function(global){
 'use strict';
 const categories={
  'deshumidificador':'https://www.leroymerlin.es/productos/calefaccion-y-climatizacion/deshumidificadores/',
  'radiador-electrico':'https://www.leroymerlin.es/productos/calefaccion-y-climatizacion/radiadores-y-emisores/emisores-termicos/',
  'termo-electrico':'https://www.leroymerlin.es/productos/calefaccion-y-climatizacion/agua-caliente-sanitaria/termos-electricos/',
  'purificador-aire':'https://www.leroymerlin.es/productos/calefaccion-y-climatizacion/purificadores-de-aire/',
  'aire-acondicionado-portatil':'https://www.leroymerlin.es/productos/calefaccion-y-climatizacion/aire-acondicionado/aire-acondicionado-portatil/',
  'pintura':'https://www.leroymerlin.es/productos/pintura-y-drogueria/pintura-para-interior/',
  'laminado':'https://www.leroymerlin.es/productos/suelos/suelos-laminados/',
  'vinilico':'https://www.leroymerlin.es/productos/suelos/suelos-vinilicos/',
  'parquet':'https://www.leroymerlin.es/productos/suelos/suelos-de-madera/parquet/',
  'ceramico':'https://www.leroymerlin.es/productos/ceramica/suelos-ceramicos/'
 };
 const mediaTypes=new Set(['deshumidificador','purificador-aire','aire-acondicionado-portatil']);
 const fmt=(x,d=0)=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:d});
 const deviceConfig={
  'deshumidificador':{name:'Deshumidificador',unit:'L/día',query:n=>'deshumidificador '+n+' litros dia',limit:90,high:'deshumidificador industrial',check:'Comprueba la extracción nominal a la temperatura y humedad indicadas por el fabricante; no la capacidad del depósito.'},
  'radiador-electrico':{name:'Radiador eléctrico',unit:'W',query:n=>'radiador eléctrico '+n+' W',limit:3000,high:'radiadores eléctricos emisores térmicos',check:'Comprueba la potencia total y la potencia admisible del circuito eléctrico.'},
  'termo-electrico':{name:'Termo eléctrico',unit:'L',query:n=>'termo eléctrico '+n+' litros',limit:300,high:'termo eléctrico acumulador gran capacidad',check:'Comprueba el volumen útil, la potencia de resistencia, el tiempo de recuperación y las condiciones de instalación.'},
  'purificador-aire':{name:'Purificador de aire',unit:'m³/h de CADR',query:n=>'purificador de aire CADR '+n+' m3/h',limit:1500,high:'purificador de aire alto CADR',check:'Consulta el CADR de partículas publicado por el fabricante a la velocidad de uso y evita equipos que generen ozono.'},
  'aire-acondicionado-portatil':{name:'Aire acondicionado portátil',unit:'BTU/h',query:n=>'aire acondicionado portátil '+n+' BTU',limit:18000,high:'aire acondicionado portátil',check:'Comprueba la capacidad frigorífica útil, la configuración del tubo y la base de ensayo; no confundas W eléctricos con W frigoríficos.'}
 };
 const floorReferences={
  'Laminado':{kind:'laminado',query:'suelo laminado ARTENS Lota 2,22 m2 caja',name:'Leroy Merlin',url:'https://www.leroymerlin.es/productos/suelo-laminado-forte-8mm-lota-ac4-osc420-artens-85540154.html'},
  'Vinílico clic':{kind:'vinilico',query:'suelo vinilico SPC Timanfaya 2,24 m2 caja',name:'Leroy Merlin',url:'https://www.leroymerlin.es/productos/suelo-vinilico-spc-en-clic-extrem-new-timanfaya-5-5mm-espesor-base-integrada-gr105-86617368.html'},
  'Parquet multicapa':{kind:'parquet',query:'parquet multicapa MEDFLOOR Baltic Wood 3,60 m2 caja',name:'Leroy Merlin',url:'https://www.leroymerlin.es/productos/parquet-multicapa-medfloor-baltic-wood-13-3mm-roble-natural-3-lamas-mb6265-3-60m2-75097615.html'},
  'Cerámico 30 × 60 cm (Vesta)':{kind:'ceramico',query:'suelo porcelanico Vesta 30x60',name:'Leroy Merlin',url:'https://www.leroymerlin.es/productos/suelo-porcelanico-vesta-efecto-piedra-natural-30x60-cm-90321395.html'},
  'Cerámico 60 × 60 cm (Marmi)':{kind:'ceramico',query:'suelo porcelanico Marmi 60x60',name:'Leroy Merlin',url:'https://www.leroymerlin.es/productos/suelo-porcelanico-marmi-efecto-marmol-silver-60x60-cm-artens-83421380.html'},
  'Cerámico 60 × 120 cm (Reims)':{kind:'ceramico',query:'porcelanico Reims 60x120',name:'ManoMano',url:'https://www.manomano.es/p/reims-baldosa-porcelanica-efecto-piedra-interior-y-exterior-gris-60x120-cm-caja-2-piezas-1-44-m-248953298?model_id=250853721'}
 };
 const searchLinks=(group)=>{
  const q=encodeURIComponent(group.query), links=[];
  if(group.reference) links.push({name:group.reference.name,href:group.reference.url,action:'Ver referencia'});
  if(categories[group.kind]&&group.reference?.name!=='Leroy Merlin')links.push({name:'Leroy Merlin',href:categories[group.kind],action:'Ver categoría'});
  if(group.reference?.name!=='ManoMano')links.push({name:'ManoMano',href:'https://www.manomano.es/busqueda/'+q,action:'Buscar'});
  links.push({name:'Amazon.es',href:'https://www.amazon.es/s?k='+q,action:'Buscar'});
  if(mediaTypes.has(group.kind))links.push({name:'MediaMarkt',href:'https://www.mediamarkt.es/es/search.html?query='+q,action:'Buscar'});
  return links;
 };
 function elem(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
 function render(target,groups,note){
  if(!target)return;
  target.replaceChildren();
  target.hidden=false;
  target.classList.add('cc-shopping');
  target.append(elem('h3','cc-shopping-title','Dónde buscar y comparar'));
  if(note)target.append(elem('p','cc-shopping-note',note));
  if(!groups.length){target.hidden=true;return;}
  groups.forEach(group=>{
   const panel=elem('section','cc-shopping-group');
   panel.append(elem('h4','cc-shopping-group-title',group.label));
   if(group.detail)panel.append(elem('p','cc-shopping-detail',group.detail));
   const grid=elem('div','cc-shopping-links');
   searchLinks(group).forEach(link=>{
    const a=elem('a','cc-shopping-link');
    a.href=link.href;a.target='_blank';a.rel='noopener noreferrer';
    a.setAttribute('aria-label',link.action+' '+group.label+' en '+link.name+' (se abre en otra pestaña)');
    a.append(elem('span','cc-shopping-store',link.name),elem('span','cc-shopping-action',link.action+' ↗'));
    grid.append(a);
   });
   panel.append(grid);target.append(panel);
  });
  target.append(elem('p','cc-shopping-disclosure','Enlaces externos directos sin códigos de afiliación. No comprobamos precios, existencias ni prestaciones de cada producto. Verifica la ficha, el vendedor, el formato de compra y los gastos de envío o instalación.'));
 }
 function device(type,required,recommended,target){
  const cfg=deviceConfig[type];
  if(!cfg||!Number.isFinite(required)||required<=0)return;
  // Use the next commercial class already computed by the calculator.
  // For CADR, round upwards to a convenient search term, not a claimed model size.
  const size=type==='purificador-aire'?Math.ceil(required/50)*50:recommended;
  const normal=Number.isFinite(size)&&size>0&&size>=required&&size<=cfg.limit;
  const label=normal?cfg.name+' · '+fmt(size)+' '+cfg.unit:cfg.name+' · '+fmt(required,2)+' '+cfg.unit+' necesarios';
  const group={kind:type,label,query:normal?cfg.query(size):cfg.high};
  if(!normal)group.detail='La demanda supera las clases orientativas disponibles en esta herramienta. Consulta una selección profesional o varios equipos cuando corresponda; las búsquedas son genéricas.';
  else if(type==='purificador-aire')group.detail='CADR mínimo calculado: '+fmt(Math.ceil(required))+' m³/h. Término de búsqueda redondeado al alza; comprueba la ficha.';
  const panel=elem('section','cc-shopping');target.append(panel);render(panel,[group],cfg.check);
 }
 function paintGroups(wall,ceiling,primer){
  const groups=[];
  (wall?.items||[]).forEach(i=>groups.push({kind:'pintura',label:'Pintura de paredes · '+i.count+' × '+fmt(i.size/100,2)+' kg',query:'pintura plástica interior '+i.size/100+' kg',detail:'Formato de referencia del cálculo; compara rendimiento y peso neto.'}));
  (ceiling?.items||[]).forEach(i=>groups.push({kind:'pintura',label:'Pintura de techos · '+i.count+' × '+fmt(i.size/100,2)+' L',query:'pintura blanca techo '+i.size/100+' litros'}));
  if(primer?.count>0)groups.push({kind:'pintura',label:'Imprimación · '+primer.count+' × '+fmt(primer.pack,2)+' '+primer.unit,query:'imprimación universal pintura '+primer.pack+' litros'});
  return groups;
 }
 function floorGroups(budgets){
  return budgets.map(b=>{
   const ref=floorReferences[b.name];
   if(!ref)return null;
   return {kind:ref.kind,label:b.name+' · '+b.count+' '+(b.count===1?'caja':'cajas'),detail:fmt(b.size,2)+' m²/caja · '+fmt(b.count*b.size,2)+' m² comprados. Si cambia el formato, recalcula las cajas.',query:ref.query,reference:ref};
  }).filter(Boolean);
 }
 global.CCShopping=Object.freeze({render,device,paintGroups,floorGroups,searchLinks});
})(window);
