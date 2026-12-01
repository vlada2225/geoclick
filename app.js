const aliases={"Alžírsko":"Algeria","Angola":"Angola","Benin":"Benin","Botswana":"Botswana","Burkina Faso":"Burkina Faso","Burundi":"Burundi","Čad":"Chad","Dem. rep. Kongo":"Democratic Republic of the Congo","Džibutsko":"Djibouti","Egypt":"Egypt","Eritrea":"Eritrea","Etiopie":"Ethiopia","Gabon":"Gabon","Gambie":"Gambia","Ghana":"Ghana","Guinea":"Guinea","Guinea-Bissau":"Guinea-Bissau","Jihoafrická rep.":"South Africa","Kamerun":"Cameroon","Keňa":"Kenya","Komory":"Comoros","Konžská republika":"Republic of the Congo","Lesotho":"Lesotho","Libérie":"Liberia","Libye":"Libya","Madagaskar":"Madagascar","Malawi":"Malawi","Mali":"Mali","Maroko":"Morocco","Mauricius":"Mauritius","Mosambik":"Mozambique","Namibie":"Namibia","Niger":"Niger","Nigérie":"Nigeria","Rovníková Guinea":"Equatorial Guinea","Rwanda":"Rwanda","Senegal":"Senegal","Seychely":"Seychelles","Sierra Leone":"Sierra Leone","Středoafrická rep.":"Central African Republic","Súdán":"Sudan","Svazijsko":"Eswatini","Tanzanie":"Tanzania","Togo":"Togo","Tunisko":"Tunisia","Uganda":"Uganda","Zambie":"Zambia","Zimbabwe":"Zimbabwe","Afghánistán":"Afghanistan","Arménie":"Armenia","Ázerbájdžán":"Azerbaijan","Bahrajn":"Bahrain","Bangladéš":"Bangladesh","Barma":"Myanmar","Bhútán":"Bhutan","Brunej":"Brunei","Čína":"China","Filipíny":"Philippines","Gruzie":"Georgia","Indie":"India","Indonésie":"Indonesia","Irák":"Iraq","Írán":"Iran","Izrael":"Israel","Japonsko":"Japan","Jemen":"Yemen","Jižní Korea":"South Korea","Jordánsko":"Jordan","Kambodža":"Cambodia","Katar":"Qatar","Kazachstán":"Kazakhstan","Kuvajt":"Kuwait","Kyrgyzstán":"Kyrgyzstan","Laos":"Laos","Libanon":"Lebanon","Malajsie":"Malaysia","Maledivy":"Maldives","Mongolsko":"Mongolia","Nepál":"Nepal","Omán":"Oman","Pákistán":"Pakistan","Palestina":"Palestine","Saúdská Arábie":"Saudi Arabia","Severní Korea":"North Korea","Singapur":"Singapore","Spojené arabské emiráty":"United Arab Emirates","Srí Lanka":"Sri Lanka","Sýrie":"Syria","Tádžikistán":"Tajikistan","Thajsko":"Thailand","Tchaj-wan":"Taiwan","Turkmenistán":"Turkmenistan","Uzbekistán":"Uzbekistan","Vietnam":"Vietnam","Východní Timor":"Timor-Leste","Nová Kaledonie":"New Caledonia","Nový Zéland":"New Zealand","Papua-Nová Guinea":"Papua New Guinea","Argentina":"Argentina","Bolívie":"Bolivia","Brazílie":"Brazil","Ekvádor":"Ecuador","Guyana":"Guyana","Chile":"Chile","Kolumbie":"Colombia","Paraguay":"Paraguay","Peru":"Peru","Surinam":"Suriname","Uruguay":"Uruguay","Venezuela":"Venezuela","Belize":"Belize","Dominikánská republika":"Dominican Republic","Guatemala":"Guatemala","Haiti":"Haiti","Honduras":"Honduras","Mexiko":"Mexico","Ceuta":"Ceuta","Čečensko":"Chechen Republic","Kašmír":"Kashmir","Kurdistán":"Kurdistan","Tibet":"Tibet","Ujgursko":"Xinjiang","Nový Jižní Wales":"New South Wales","Tasmánie":"Tasmania","Victoria":"Victoria","Francouzská Guyana":"French Guiana","Aljaška":"Alaska","Britská Kolumbie":"British Columbia","Florida":"Florida","Manitoba":"Manitoba","Massachusetts":"Massachusetts","Pobřeží slonoviny":"Ivory Coast"};
const $=id=>document.getElementById(id);
let terms=[],features=[],cityFeatures=[],orogPolygons=[],orogPoints=[],riverFeatures=[],hydrosphereFeatures=[],otherTermFeatures=[],questions=[],deck=[],current=null,score=0,wrong=0,answered=0,streak=0,best=0,remaining=null,timer=null,active=false,locked=false,attemptsThisQuestion=0;
let zoomBehavior,projection,advanceTimer=null;

function norm(s){return(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function match(t){let n=norm(aliases[t.name]||t.name);return features.find(f=>[f.properties.ADMIN,f.properties.NAME,f.properties.NAME_EN].some(x=>norm(x)===n))}
function orogTarget(term){return {term,polygons:orogPolygons.filter(f=>norm(f.properties.quiz_term||f.properties.name)===norm(term.name)),points:orogPoints.filter(f=>norm(f.properties.name)===norm(term.name))}}
function map(){
  projection=d3.geoRobinson().fitExtent([[12,12],[1188,638]],{type:'Sphere'});
  const path=d3.geoPath(projection).pointRadius(7),svg=d3.select('#map');
  const hydroLayer=d3.select('#other-hydrosphere');
  const otherTermLayer=d3.select('#other-terms');
  const countryLayer=d3.select('#countries'),riverLayer=d3.select('#rivers'),cityLayer=d3.select('#cities'),polyLayer=d3.select('#orography-polygons'),pointLayer=d3.select('#orography-points');
  countryLayer.selectAll('path').data(features).join('path').attr('class',d=>d.geometry.type==='Point'?'country country-point':'country').attr('d',path).on('click',function(event,f){if($('filter').value==='Státy a regiony'&&active){event.stopPropagation();pick(f)}});
  hydroLayer.selectAll('.hydro-target').data(hydrosphereFeatures).join('path').attr('class','hydro-target').attr('d',path).attr('pointer-events','none');
  otherTermLayer.selectAll('.other-target').data(otherTermFeatures).join('path').attr('class','other-target').attr('d',path).attr('pointer-events','none');
  riverLayer.selectAll('.river-line').data(riverFeatures).join('path').attr('class',d=>d.geometry.type==='Point'?'river-line river-point':'river-line').attr('d',path);
  riverLayer.selectAll('.river-hit').data(riverFeatures).join('path').attr('class','river-hit').attr('d',path).attr('pointer-events','none').on('click',function(event,f){if($('filter').value==='Řeky'&&active&&!locked){event.stopPropagation();pick(f)}});
  resizeRiverStrokes(1);
  polyLayer.selectAll('path').data(orogPolygons).join('path').attr('class','orog-polygon').attr('d',path).on('click',function(event,f){if($('filter').value==='Orografie'&&active){event.stopPropagation();pick(f)}});
  pointLayer.selectAll('circle').data(orogPoints).join('circle').attr('class','orog-dot').attr('cx',d=>projection(d.geometry.coordinates)[0]).attr('cy',d=>projection(d.geometry.coordinates)[1]).attr('r',3.5);
  zoomBehavior=d3.zoom().extent([[0,0],[1200,650]]).scaleExtent([1,14]).on('zoom',e=>{
    countryLayer.attr('transform',e.transform);
    riverLayer.attr('transform',e.transform);
    hydroLayer.attr('transform',e.transform);
    otherTermLayer.attr('transform',e.transform);
    resizeRiverStrokes(e.transform.k);
    cityLayer.attr('transform',e.transform);
    polyLayer.attr('transform',e.transform);
    pointLayer.attr('transform',e.transform);

    // Zachovej velikost bodových značek v pixelech i při přiblížení mapy.
    const k=e.transform.k;
    pointLayer.selectAll('.orog-dot').attr('r',3.5/k);
    pointLayer.selectAll('.orog-mark').attr('r',function(){
        return d3.select(this).classed('orog-revealed') ? 8/k : 7/k;
    }).style('stroke-width',function(){
        return d3.select(this).classed('orog-revealed') ? 1.2/k+'px' : 1.4/k+'px';
    });
    cityLayer.selectAll('.city-city-correct').attr('r',5/k).style('stroke-width',1.4/k+'px');
    cityLayer.selectAll('.city-revealed').attr('r',4/k).style('stroke-width',1/k+'px');
});
  svg.call(zoomBehavior).on('dblclick.zoom',null);
  window.addEventListener('resize',()=>resizeRiverStrokes(d3.zoomTransform(svg.node()).k));
  svg.on('click.river-miss',function(event){
    if($('filter').value!=='Řeky'||!active||!current||locked)return;
    if(current.feature.geometry.type==='Point'){
      const point=d3.pointer(event,this),transform=d3.zoomTransform(this);
      const xy=projection(current.feature.geometry.coordinates);
      const screen=xy&&transform.apply(xy);
      if(screen&&Math.hypot(screen[0]-point[0],screen[1]-point[1])<=28)pick(current.feature);
      else wrongAttempt();
    }else wrongAttempt();
  });
  // Ostatní geografické objekty: vyhodnocení přes geografickou polohu kliknutí,
  // nikoli přes SVG hit-testing průhledných polygonů. Funguje i při zoomu.
  svg.on('click.other-hit',function(event){
    const category=$('filter').value;
    if(!['Ostatní hydrosféra','Ostatní pojmy'].includes(category)||!active||!current||!current.feature||locked)return;
    const point=d3.pointer(event,this);
    const transform=d3.zoomTransform(this);
    const base=transform.invert(point);
    const lonlat=projection.invert(base);
    let hit=!!(lonlat&&d3.geoContains(current.feature,lonlat));
    // Malá klikací tolerance pro úzké nebo bodově lokalizované objekty.
    if(!hit){
      const centroid=d3.geoCentroid(current.feature);
      const xy=projection(centroid);
      if(xy){const screen=transform.apply(xy);const rect=this.getBoundingClientRect();const tolerance=34*(1200/Math.max(1,rect.width));hit=Math.hypot(screen[0]-point[0],screen[1]-point[1])<=tolerance;}
    }
    if(hit)pick(current.feature);else wrongAttempt();
  });
  svg.on('click.city-orog',function(event){
    const category=$('filter').value;if(!active||!current||locked)return;
    if(category!=='Města'&&category!=='Orografie')return;
    const point=d3.pointer(event,this),transform=d3.zoomTransform(this);let bestFeature=null,bestDistance=Infinity;
    const candidates=category==='Města'?cityFeatures:orogPoints;
    for(const feature of candidates){const xy=projection(feature.geometry.coordinates);if(!xy)continue;const screen=transform.apply(xy),distance=Math.hypot(screen[0]-point[0],screen[1]-point[1]);if(distance<bestDistance){bestDistance=distance;bestFeature=feature}}
    if(bestFeature&&bestDistance<=26)pick(bestFeature);else wrongAttempt();
  });
  // Malé ostrovy a státy: klikací tolerance kolem všech částí právě hledaného státu.
  // Geometrie na mapě se nezvětšuje; rozšiřuje se pouze neviditelná hit oblast.
  svg.on('click.country-hit',function(event){
    if($('filter').value!=='Státy a regiony'||!active||!current||locked)return;
    const point=d3.pointer(event,this);
    const transform=d3.zoomTransform(this);
    const rect=this.getBoundingClientRect();
    const tolerance=20*(1200/Math.max(1,rect.width));
    const geom=current.feature.geometry;
    if(geom.type==='Point'){
      const xy=projection(geom.coordinates),screen=xy&&transform.apply(xy);
      if(screen&&Math.hypot(screen[0]-point[0],screen[1]-point[1])<=28)pick(current.feature);
      else wrongAttempt();
      return;
    }
    const polygons=geom.type==='Polygon'?[geom.coordinates]:
                   geom.type==='MultiPolygon'?geom.coordinates:[];
    let nearest=Infinity;
    for(const coordinates of polygons){
      const part={type:'Feature',properties:{},geometry:{type:'Polygon',coordinates}};
      const centroid=d3.geoCentroid(part);
      const xy=projection(centroid);
      if(!xy||!Number.isFinite(xy[0])||!Number.isFinite(xy[1]))continue;
      const screen=transform.apply(xy);
      const distance=Math.hypot(screen[0]-point[0],screen[1]-point[1]);
      if(distance<nearest)nearest=distance;
    }
    if(nearest<=tolerance)pick(current.feature);
    else wrongAttempt();
  });
  $('zoomIn').onclick=()=>svg.transition().duration(180).call(zoomBehavior.scaleBy,1.6);
  $('zoomOut').onclick=()=>svg.transition().duration(180).call(zoomBehavior.scaleBy,1/1.6);
  $('zoomReset').onclick=()=>svg.transition().duration(220).call(zoomBehavior.transform,d3.zoomIdentity);
}
function resizeRiverStrokes(k){
 const node=d3.select('#map').node();
 if(!node)return;
 const rect=node.getBoundingClientRect();
 const responsiveScale=1200/Math.max(1,rect.width);
 d3.select('#rivers').selectAll('.river-line').style('stroke-width',function(){const el=d3.select(this);return ((el.classed('correct')||el.classed('revealed'))?3.2:1.55)*responsiveScale/k+'px'});
 d3.select('#rivers').selectAll('.river-hit').style('stroke-width',48*responsiveScale/k+'px');
}
function setRiverInteraction(){d3.select('#rivers').selectAll('.river-hit').style('pointer-events',active&&$('filter').value==='Řeky'?'stroke':'none')}
function setOtherInteraction(){d3.selectAll('#other-hydrosphere .hydro-target,#other-terms .other-target').style('pointer-events','none')}
function riverMatch(term){const n=norm(term.name);return riverFeatures.find(f=>norm(f.properties.name)===n)}
function resetColors(){d3.selectAll('.country,.orog-polygon,.river-line,.hydro-target,.other-target').classed('wrong',false).classed('revealed',false).classed('correct',false);d3.select('#cities').selectAll('*').remove();d3.select('#orography-points').selectAll('.orog-mark').remove()}
function clearWrongMarks(){d3.selectAll('.country,.orog-polygon,.river-line,.hydro-target,.other-target').classed('wrong',false).classed('revealed',false)}
function resetZoom(){if(zoomBehavior)d3.select('#map').call(zoomBehavior.transform,d3.zoomIdentity)}
function zoomToCurrent(category){
 const svg=d3.select('#map');
 const node=svg.node();
 const vb=node.viewBox.baseVal;
 const width=vb.width||1200;
 const height=vb.height||650;
 const padding=90;
 let bounds=null;

 function addBounds(b){
  if(!b||!b[0]||!b[1])return;
  const values=[b[0][0],b[0][1],b[1][0],b[1][1]];
  if(!values.every(Number.isFinite))return;
  if(!bounds){
   bounds=[[b[0][0],b[0][1]],[b[1][0],b[1][1]]];
  }else{
   bounds[0][0]=Math.min(bounds[0][0],b[0][0]);
   bounds[0][1]=Math.min(bounds[0][1],b[0][1]);
   bounds[1][0]=Math.max(bounds[1][0],b[1][0]);
   bounds[1][1]=Math.max(bounds[1][1],b[1][1]);
  }
 }

 // Získání skutečného rozsahu hledaného objektu v souřadnicích mapy.
 if(category==='Státy a regiony'&&current.feature){
  addBounds(d3.geoPath(projection).bounds(current.feature));
 }else if(category==='Města'&&current.feature){
  const p=projection(current.feature.geometry.coordinates);
  if(p)addBounds([[p[0]-18,p[1]-18],[p[0]+18,p[1]+18]]);
 }else if(category==='Řeky'&&current.feature){
  addBounds(d3.geoPath(projection).bounds(current.feature));
 }else if(['Ostatní hydrosféra','Ostatní pojmy'].includes(category)&&current.feature){
  addBounds(d3.geoPath(projection).bounds(current.feature));
 }else if(category==='Orografie'&&current.target){
  current.target.polygons.forEach(f=>{
   addBounds(d3.geoPath(projection).bounds(f));
  });
  current.target.points.forEach(f=>{
   const p=projection(f.geometry.coordinates);
   if(p)addBounds([[p[0]-18,p[1]-18],[p[0]+18,p[1]+18]]);
  });
 }

 if(!bounds){
  console.warn('GeoClick zoom: pro hledaný objekt nebylo možné vypočítat hranice.');
  return;
 }

 const centerX=(bounds[0][0]+bounds[1][0])/2;
 const centerY=(bounds[0][1]+bounds[1][1])/2;
 const objectWidth=Math.max(36,bounds[1][0]-bounds[0][0]);
 const objectHeight=Math.max(36,bounds[1][1]-bounds[0][1]);

 // Měřítko se přizpůsobí velikosti objektu a nikdy nepřekročí limit D3 zoomu.
 const fitX=(width-2*padding)/objectWidth;
 const fitY=(height-2*padding)/objectHeight;
 let scale=Math.min(fitX,fitY,12);
 if(category==='Města')scale=5.5;
 scale=Math.max(1.15,Math.min(12,scale));

 // D3 transformace: nejprve měřítko, poté posun středu objektu do středu SVG.
 const transform=d3.zoomIdentity
  .translate(width/2-scale*centerX,height/2-scale*centerY)
  .scale(scale);

 // Zrušíme případnou předchozí animaci a spustíme nové centrování.
 svg.interrupt();
 svg.transition()
  .duration(850)
  .ease(d3.easeCubicInOut)
  .call(zoomBehavior.transform,transform);
}
function fmt(s){return s===null?'∞':String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function stats(){$('score').textContent=score;$('wrong').textContent=wrong;$('questionCount').textContent=`Otázka ${answered+(current?1:0)}`;$('streak').textContent=`Série: ${streak}`;$('progress').style.width=(answered/Math.max(1,questions.length)*100)+'%';$('progressText').textContent=`${answered} / ${questions.length}`}
function end(msg){if(!active)return;active=false;setRiverInteraction();setOtherInteraction();if(msg==='Všechny dostupné pojmy jsou hotové.')window.geoclickTrack?.('kvíz-dokončen');clearInterval(timer);timer=null;clearTimeout(advanceTimer);advanceTimer=null;$('feedback').textContent=msg;$('next').disabled=true;$('finalCorrect').textContent=score;$('finalWrong').textContent=wrong;$('finalAccuracy').textContent=(answered?Math.round(score/Math.max(1,score+wrong)*100):0)+' %';$('finalStreak').textContent=best;$('results').classList.remove('hidden')}
function tick(){if(remaining===null)return;if(remaining<=0){$('timer').textContent='00:00';end('Čas vypršel.');return}remaining--;$('timer').textContent=fmt(remaining)}
function show(){clearTimeout(advanceTimer);advanceTimer=null;clearWrongMarks();attemptsThisQuestion=0;if(!deck.length){end('Všechny dostupné pojmy jsou hotové.');return}current=deck.pop();locked=false;$('term').textContent=current.term.name;$('category').textContent=current.term.category;$('feedback').textContent='Najdi hledané místo na mapě.';$('feedback').className='';$('next').disabled=true;$('next').textContent='Další pojem →';stats()}
function markPoint(feature,kind){
 const xy=projection(feature.geometry.coordinates),circle=d3.select(kind==='city'?'#cities':'#orography-points').append('circle')
  .attr('class',`orog-mark ${kind==='city'?'city-':''}${kind}-correct`)
  .attr('cx',xy[0]).attr('cy',xy[1]).attr('r',kind==='city'?5:7);
 if(kind==='city'){
  const firstTry=attemptsThisQuestion===0;
  circle.style('fill',firstTry?'#22c55e':'#facc15').style('stroke','#ffffff').style('stroke-width','1.4px');
 }
}
function pick(f){
 if(!active||!current||locked)return;const category=$('filter').value;let correct=false;
 if(category==='Státy a regiony')correct=f===current.feature;
 else if(category==='Řeky')correct=f===current.feature;
 else if(category==='Ostatní hydrosféra'||category==='Ostatní pojmy')correct=f===current.feature;
 else if(category==='Města')correct=f===current.feature;
 else if(category==='Orografie')correct=current.target.polygons.includes(f)||current.target.points.includes(f);
 if(correct){locked=true;answered++;score++;streak++;best=Math.max(best,streak);$('feedback').textContent='✓ Správně!';$('feedback').className='good';
   if(category==='Státy a regiony')d3.selectAll('.country').filter(d=>d===f).classed('correct',true);
   else if(category==='Řeky'){d3.selectAll('.river-line').filter(d=>d===f).classed('correct',true);resizeRiverStrokes(d3.zoomTransform(d3.select('#map').node()).k)}
   else if(category==='Ostatní hydrosféra'){const target=d3.selectAll('.hydro-target').filter(d=>d===f);target.classed('wrong',false).classed('correct',attemptsThisQuestion===0).classed('revealed',attemptsThisQuestion>0);}
   else if(category==='Ostatní pojmy'){const target=d3.selectAll('.other-target').filter(d=>d===f);target.classed('wrong',false).classed('correct',attemptsThisQuestion===0).classed('revealed',attemptsThisQuestion>0);}
   else if(category==='Města')markPoint(f,'city');
   else if(f.geometry.type==='Point')markPoint(f,'orog');else d3.selectAll('.orog-polygon').filter(d=>d===f).classed('correct',true);
   stats();$('progress').style.width=(answered/questions.length*100)+'%';$('progressText').textContent=`${answered} / ${questions.length}`;$('next').disabled=true;$('next').textContent='Další pojem se načítá…';advanceTimer=setTimeout(()=>{if(active&&locked)show()},650);
 }else{if(category==='Státy a regiony')d3.selectAll('.country').filter(d=>d===f).classed('wrong',true);if(category==='Řeky')d3.selectAll('.river-line').filter(d=>d===f).classed('wrong',true);if(category==='Ostatní hydrosféra')d3.selectAll('.hydro-target').filter(d=>d===f).classed('wrong',true).classed('correct',false).classed('revealed',false);if(category==='Ostatní pojmy')d3.selectAll('.other-target').filter(d=>d===f).classed('wrong',true).classed('correct',false).classed('revealed',false);if(category==='Orografie'&&f.geometry.type!=='Point')d3.selectAll('.orog-polygon').filter(d=>d===f).classed('wrong',true);wrongAttempt()}
}
function wrongAttempt(){if(!active||!current||locked)return;wrong++;attemptsThisQuestion++;streak=0;if(attemptsThisQuestion>=3){locked=true;answered++;$('feedback').textContent='Třetí chybný pokus — správná poloha je označena žlutě.';$('feedback').className='bad';const category=$('filter').value;
 if(category==='Státy a regiony')d3.selectAll('.country').filter(d=>d===current.feature).classed('revealed',true).classed('wrong',false);
 else if(category==='Řeky'){d3.selectAll('.river-line').filter(d=>d===current.feature).classed('revealed',true).classed('wrong',false);resizeRiverStrokes(d3.zoomTransform(d3.select('#map').node()).k)}
 else if(category==='Ostatní hydrosféra')d3.selectAll('.hydro-target').filter(d=>d===current.feature).classed('revealed',true).classed('wrong',false);
 else if(category==='Ostatní pojmy')d3.selectAll('.other-target').filter(d=>d===current.feature).classed('revealed',true).classed('wrong',false);
 else if(category==='Města'){const xy=projection(current.feature.geometry.coordinates);d3.select('#cities').append('circle').attr('class','city-revealed').attr('cx',xy[0]).attr('cy',xy[1]).attr('r',4).style('fill','#ef4444').style('stroke','#ffffff').style('stroke-width','1px')}
 else {current.target.polygons.forEach(f=>d3.selectAll('.orog-polygon').filter(d=>d===f).classed('revealed',true));current.target.points.forEach(f=>{const xy=projection(f.geometry.coordinates);d3.select('#orography-points').append('circle').attr('class','orog-mark orog-revealed').attr('cx',xy[0]).attr('cy',xy[1]).attr('r',8)})}
 zoomToCurrent(category);$('next').disabled=false;$('next').textContent='Další pojem →';
 }else{$('feedback').textContent=`✕ Špatně. Ještě ${3-attemptsThisQuestion} ${3-attemptsThisQuestion===1?'pokus':'pokusy'}.`;$('feedback').className='bad'}
 stats();$('progress').style.width=(answered/Math.max(1,questions.length)*100)+'%';$('progressText').textContent=`${answered} / ${questions.length}`}
function start(){clearInterval(timer);clearTimeout(advanceTimer);advanceTimer=null;resetColors();resetZoom();score=wrong=answered=streak=best=0;active=true;window.geoclickTrack?.('kvíz-spuštěn-'+({ 'Státy a regiony':'staty-regiony','Města':'mesta','Orografie':'orografie','Řeky':'reky','Ostatní hydrosféra':'ostatni-hydrosfera','Ostatní pojmy':'ostatni-pojmy' }[$('filter').value]||'ostatni'));$('results').classList.add('hidden');const category=$('filter').value;setRiverInteraction();setOtherInteraction();
 if(category==='Státy a regiony')questions=terms.filter(t=>t.category===category).map(term=>({term,feature:match(term)})).filter(x=>x.feature);
 else if(category==='Města')questions=terms.filter(t=>t.category===category).map(term=>({term,feature:cityFeatures.find(f=>norm(f.properties.name)===norm(term.name))})).filter(x=>x.feature);
 else if(category==='Orografie')questions=terms.filter(t=>t.category===category).map(term=>({term,target:orogTarget(term)})).filter(x=>x.target.polygons.length||x.target.points.length);
 else if(category==='Řeky')questions=terms.filter(t=>t.category===category).map(term=>({term,feature:riverMatch(term)})).filter(x=>x.feature);
 else if(category==='Ostatní hydrosféra')questions=terms.filter(t=>t.category===category).map(term=>({term,feature:hydrosphereFeatures.find(f=>f.properties.name===term.name)})).filter(x=>x.feature);
 else if(category==='Ostatní pojmy')questions=terms.filter(t=>t.category===category).map(term=>({term,feature:otherTermFeatures.find(f=>f.properties.name===term.name)})).filter(x=>x.feature);
 deck=questions.slice().sort(()=>Math.random()-.5);if(!deck.length){active=false;setRiverInteraction();setOtherInteraction();$('feedback').textContent='Pro kategorii nejsou dostupná geografická data.';return}let limit=Number($('duration').value);remaining=limit===0?null:limit;$('timer').textContent=fmt(remaining);if(remaining!==null)timer=setInterval(tick,1000);$('feedback').textContent=`Načteno ${questions.length} lokalizovaných pojmů.`;stats();show()}
async function init(){try{let [t,c,ct,op,oi,rv,hyd,oth]=await Promise.all([fetch('./terms.json').then(r=>{if(!r.ok)throw Error('terms.json '+r.status);return r.json()}),fetch('./countries.geojson').then(r=>{if(!r.ok)throw Error('countries.geojson '+r.status);return r.json()}),fetch('./cities.geojson').then(r=>{if(!r.ok)throw Error('cities.geojson '+r.status);return r.json()}),fetch('./orography_polygons.geojson').then(r=>{if(!r.ok)throw Error('orography_polygons.geojson '+r.status);return r.json()}),fetch('./orography_points.geojson').then(r=>{if(!r.ok)throw Error('orography_points.geojson '+r.status);return r.json()}),fetch('./rivers.geojson').then(r=>{if(!r.ok)throw Error('rivers.geojson '+r.status);return r.json()}),fetch('./other_hydrosphere.geojson').then(r=>{if(!r.ok)throw Error('other_hydrosphere.geojson '+r.status);return r.json()}),fetch('./other_terms.geojson').then(r=>{if(!r.ok)throw Error('other_terms.geojson '+r.status);return r.json()})]);
 terms=t;features=c.features;cityFeatures=ct.features;orogPolygons=op.features;orogPoints=oi.features;riverFeatures=rv.features;hydrosphereFeatures=hyd.features;otherTermFeatures=oth.features;map();const n=terms.filter(t=>t.category==='Státy a regiony'&&match(t)).length,m=terms.filter(t=>t.category==='Města'&&cityFeatures.some(f=>norm(f.properties.name)===norm(t.name))).length,o=terms.filter(t=>t.category==='Orografie'&&(orogTarget(t).polygons.length||orogTarget(t).points.length)).length,r=terms.filter(t=>t.category==='Řeky'&&riverMatch(t)).length,h=terms.filter(t=>t.category==='Ostatní hydrosféra'&&hydrosphereFeatures.some(f=>f.properties.name===t.name)).length,q=terms.filter(t=>t.category==='Ostatní pojmy'&&otherTermFeatures.some(f=>f.properties.name===t.name)).length;
 $('category').textContent=`${n} států · ${m} měst · ${o} orografických pojmů · ${r} řek`;$('feedback').textContent=`Připraveno ${n} států, ${m} měst, ${o} orografických pojmů a ${r} řek, ${h} hydrosférických a ${q} ostatních pojmů.`;$('start').onclick=start;$('restart').onclick=start;$('next').onclick=()=>{if(active&&locked)show()};
 }catch(e){console.error(e);$('feedback').textContent='Chyba při načítání dat: '+e.message}}
init();