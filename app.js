'use strict';
const compounds=DATA.compounds, foods=DATA.foods;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=x=>x===null||x===undefined?'—':x!==0&&Math.abs(x)<.01?Number(x.toPrecision(6)).toString():Number(x).toLocaleString('en-US',{maximumFractionDigits:4,minimumFractionDigits:2});
const label=c=>compounds[c].label;
const pair=(f,c)=>f.pairs[c];
const statname=()=>$('stat').selectedOptions[0].textContent;
const statkey=()=>$('stat').value;
const value=(f,c)=>pair(f,c)?.stats[statkey()]??null;
const records=(f,c)=>pair(f,c)?.rows??[];
let view=location.hash==='#design-b'?'b':'a', focus=DATA.defaults[0], columns=[...DATA.defaults], selected=null, detailC=null, pins=new Set();
let rangeCache=new Map(),rangesStat='';
function rangeFor(c){
 if(rangesStat!==statkey()){rangeCache.clear();rangesStat=statkey()}
 if(!rangeCache.has(c)){let vs=foods.map(f=>value(f,c)).filter(v=>v!==null);rangeCache.set(c,{min:Math.min(0,...vs),max:Math.max(0,...vs)})}
 return rangeCache.get(c);
}
function globalRange(){let rs=columns.map(rangeFor);return {min:Math.min(...rs.map(r=>r.min)),max:Math.max(...rs.map(r=>r.max))}}
function announce(s){$('message').textContent=s}
function syncSearch(){ $('compound-search').value=label(focus);$('focuslabel').textContent=`Selected: ${label(focus)} · ${compounds[focus].CID?'PubChem CID '+compounds[focus].CID:'PubChem CID unavailable'}` }
function showCompoundResults(){
 let q=$('compound-search').value.trim().toLocaleLowerCase();
 let results=compounds.map((m,c)=>({m,c})).filter(({m})=>!q||[m.label,m.CID,...m.aliases].some(x=>x.toLocaleLowerCase().includes(q)));
 results.sort((a,b)=>(b.m.label.toLocaleLowerCase().startsWith(q)?1:0)-(a.m.label.toLocaleLowerCase().startsWith(q)?1:0)||b.m.rowCount-a.m.rowCount||a.m.label.localeCompare(b.m.label));
 $('compound-results').innerHTML=`<div class="resultcount">${results.length} result(s) · Showing ${Math.min(15,results.length)} · refine search for more</div>`+results.slice(0,15).map(({m,c})=>`<button type="button" role="option" aria-selected="${c===focus}" onclick="selectCompound(${c})"><strong>${esc(m.label)}</strong><small>${esc(m.CID?'CID '+m.CID:'No CID')} · ${m.rowCount.toLocaleString()} source rows</small></button>`).join('')+(results.length?'':'<p>No matching compound. Try a name or PubChem CID.</p>');
 $('compound-results').classList.remove('hidden');$('compound-search').setAttribute('aria-expanded','true');
}
function closeResults(){ $('compound-results').classList.add('hidden');$('compound-search').setAttribute('aria-expanded','false') }
function selectCompound(c){
 if(view==='b'&&!columns.includes(c)&&columns.length>=6){announce('Six comparison columns are already shown. Remove one using its Remove button, then select the new compound.');closeResults();syncSearch();return}
 focus=c;if(view==='b'&&!columns.includes(c))columns.push(c);selected=null;detailC=null;syncSearch();closeResults();announce(`Selected ${label(c)}.`);render();
}
function compoundKey(event){
 if(event.key==='Escape'){closeResults();syncSearch()}
 if(event.key==='ArrowDown'){event.preventDefault();$('compound-results').querySelector('button')?.focus()}
 if(event.key==='Enter'){event.preventDefault();if($('compound-results').classList.contains('hidden'))showCompoundResults();else $('compound-results').querySelector('button')?.click()}
}
function removeColumn(c){
 if(columns.length===1){announce('Keep at least one comparison compound.');return}
 columns=columns.filter(x=>x!==c);if(focus===c){focus=columns[0];detailC=null;selected=null;syncSearch()};announce(`Removed ${label(c)} from the matrix.`);render();
}
function restoreColumns(){columns=[...DATA.defaults];focus=columns[0];selected=null;detailC=null;syncSearch();announce('Restored the four default comparison compounds.');render()}
function base(){let q=$('search').value.trim().toLocaleLowerCase(),prep=$('prep').value;return foods.filter(f=>f.name.toLocaleLowerCase().includes(q)&&(!prep||f.name.toLocaleLowerCase().split(/[^a-z]+/).includes(prep)))}
function matches(){let threshold=$('minimum').value.trim(),min=threshold===''?null:Number(threshold);return base().filter(f=>view==='b'||value(f,focus)!==null&&(min===null||value(f,focus)>=min)).sort((a,b)=>{let x=value(a,focus),y=value(b,focus);return x===null?(y===null?a.name.localeCompare(b.name):1):y===null?-1:y-x||a.name.localeCompare(b.name)})}
const visible=()=>matches().slice(0,+$('top').value);
function setView(v){
 view=v;location.hash='design-'+v;
 if(view==='a')detailC=null;
 if(view==='b'&&!columns.includes(focus)){if(columns.length>=6)columns=columns.slice(0,5);columns.push(focus)}
 closeResults();render();
}
function choose(id,c=focus){selected=id;detailC=c;render()}
function reset(){focus=DATA.defaults[0];columns=[...DATA.defaults];$('prep').value='';$('search').value='';$('minimum').value='';$('stat').value='median';$('top').value='12';$('scale').value='column';selected=null;detailC=null;pins.clear();syncSearch();closeResults();announce('Reset filters, summaries, comparison set and pins.');render()}
const metric=(a,b)=>`<div class="metric"><strong>${a}</strong><span>${b}</span></div>`;
function render(){
 const c=focus,items=visible(),all=base(),known=all.filter(f=>value(f,c)!==null),missing=all.length-known.length;
 if(!items.some(f=>f.id===selected)){selected=items[0]?.id;detailC=null}
 if(view==='a')detailC=null;
 document.body.classList.toggle('matrixview',view==='b');$('tabA').classList.toggle('active',view==='a');$('tabB').classList.toggle('active',view==='b');$('tabA').setAttribute('aria-pressed',view==='a');$('tabB').setAttribute('aria-pressed',view==='b');
 $('minlabel').classList.toggle('hidden',view==='b');$('matrix-controls').classList.toggle('hidden',view==='a');
 $('scope').textContent=`FULL COURSE DATA · ${DATA.audit.rows.toLocaleString()} source rows · ${foods.length.toLocaleString()} food descriptions · ${compounds.length} searchable compound groups (${DATA.audit.originalLabels} source labels) · Displaying ${items.length} of ${matches().length} matching foods`;
 $('metrics').innerHTML=metric(known.length.toLocaleString(),`foods with numeric ${esc(label(c))} after text filters`)+metric(known.length?fmt(Math.max(...known.map(f=>value(f,c)))):'—',`highest ${statname().toLowerCase()} source value · unit unconfirmed`)+metric(missing.toLocaleString(),'foods without numeric focus-compound records after text filters');
 $('column-chips').innerHTML=columns.map(j=>`<span class="columnchip">${esc(label(j))}<button type="button" aria-label="Remove ${esc(label(j))}" onclick="removeColumn(${j})">×</button></span>`).join('');
 if(view==='a')renderBars(items,c,missing);else renderMatrix(items,c);
 renderDetails();renderPins();
}
function renderBars(items,c,missing){
 let r=rangeFor(c),span=r.max-r.min||1,zero=-r.min/span*100;
 $('chart').innerHTML=`<div class="cardhead"><div><div class="eyebrow">Design A / rank and inspect</div><h2>${esc(label(c))} by food</h2><p class="muted scale">${statname()} of reported Cmpd_Val · source units unconfirmed</p></div><span class="pill">Largest first</span></div><div class="axis"><span>${fmt(r.min)}</span><span>${fmt((r.min+r.max)/2)}</span><span>${fmt(r.max)}</span></div>`+(items.length?items.map((f,i)=>{let v=value(f,c),start=(Math.min(v,0)-r.min)/span*100,width=Math.abs(v)/span*100;return `<button class="barrow ${f.id===selected?'selected':''}" onclick="choose('${f.id}')" aria-label="Inspect ${esc(f.name)}"><span class="foodname">${i+1}. ${esc(f.name)}<small>${records(f,c).length} source row(s)${v===0?' · zero summary':''}${v<0?' · negative source value':''}</small></span><span class="track"><span class="zeroline" style="left:${zero}%"></span><span class="fill ${v<0?'negative':''}" style="position:absolute;left:${start}%;width:${width}%;min-width:0"></span></span><span class="value">${fmt(v)}</span></button>`}).join(''):'<div class="empty">No numeric records match.<br>Clear the minimum or reset the filters.</div>')+`<p class="help">${missing} foods without numeric focus records are excluded from this ranking. Zeros and negative source values are retained. Bars share a fixed full-data axis. Click a row for exact source values.</p>`;
}
function renderMatrix(items,c){
 let isGlobal=$('scale').value==='global',shared=globalRange();
 $('scale-warning').textContent=isGlobal?`Shared range ${fmt(shared.min)} to ${fmt(shared.max)} across the selected columns and all foods (${statname().toLowerCase()}). Units and weight basis are unconfirmed: this compares supplied numbers, not validated concentrations or health benefits.`:'Each column uses its own full-data range, including zero. Equal colors across columns need not mean equal source values. Labels always show the selected summary, not percentages.';
 $('chart').innerHTML=`<div class="cardhead"><div><div class="eyebrow">Design B / compare patterns</div><h2>Foods × selected compounds</h2><p class="muted scale">Cell labels: ${statname().toLowerCase()} Cmpd_Val · sorted by ${esc(label(c))}</p></div><span class="pill">${isGlobal?'Global color scale':'Within-column color'}</span></div><div class="legend"><span>${isGlobal?fmt(shared.min):'Column low (includes 0)'}</span><span class="gradient"></span><span>${isGlobal?fmt(shared.max):'Column high'}</span></div><div class="matrixscroll"><table><thead><tr><th>Pin / exact food description</th>${columns.map(j=>`<th><button class="${j===c?'active':''}" onclick="focus=${j};selected=null;detailC=null;syncSearch();render()">${esc(label(j))}${j===c?' ↓':''}</button></th>`).join('')}</tr></thead><tbody>${items.map(f=>`<tr><th class="rowlabel"><label><input type="checkbox" aria-label="Pin ${esc(f.name)}" ${pins.has(f.id)?'checked':''} onchange="pin('${f.id}',this.checked)">${esc(f.name)}</label></th>${columns.map(j=>{let v=value(f,j),r=isGlobal?shared:rangeFor(j),t=v===null?0:(v-r.min)/(r.max-r.min||1);t=Math.max(0,Math.min(1,t));let bg=`rgb(${Math.round(237-t*214)},${Math.round(245-t*154)},${Math.round(231-t*149)})`;return `<td><button onclick="choose('${f.id}',${j})" aria-label="Inspect ${esc(f.name)} / ${esc(label(j))}" class="${v===null?'missing ':''}${v<0?'negativecell ':''}${f.id===selected&&j===(detailC??c)?'cellselected':''}" style="background:${bg};color:${t>.57?'white':'#173c35'}" title="${esc(label(j))}: ${v===null?'no numeric record':v+' source units'}; color range ${r.min} to ${r.max}">${fmt(v)}</button></td>`}).join('')}</tr>`).join('')}</tbody></table></div>${items.length?'':'<div class="empty">No descriptions match. Clear search or reset.</div>'}<p class="help">Click a cell for source records without reordering. Click a column to sort. Hatched — is missing; 0.00 is a zero summary (inspect contributing rows). Negative values are flagged. Pin foods for persistent comparisons.</p>`;
}
function renderDetails(){
 let f=foods.find(x=>x.id===selected),c=view==='a'?focus:(detailC??focus);
 if(!f){$('detail').innerHTML='<h2>Source record details</h2><p>No food selected. Adjust filters.</p>';return}
 let v=value(f,c),m=compounds[c],p=pair(f,c),rr=records(f,c),numeric=p?.numericCount??0;
 $('detail').innerHTML=`<div class="eyebrow">Selected food and compound</div><h2>${esc(f.name)}</h2><p class="muted">${esc(label(c))} · ${statname()} of source rows</p><div class="detailvalue">${fmt(v)}</div><div class="muted">${v===null?'No numeric record for this pair':'Cmpd_Val · source units unconfirmed'}</div><dl><dt>Source rows / numeric</dt><dd>${rr.length} / ${numeric} (not studies)</dd><dt>Observed min–max</dt><dd>${numeric?fmt(p.stats.min)+' – '+fmt(p.stats.max):'—'}</dd><dt>Class / subclass</dt><dd>${esc(m.classes.join('; ')||'Not supplied')} / ${esc(m.subclasses.join('; ')||'Not supplied')}</dd><dt>PubChem CID</dt><dd>${/^\d+$/.test(m.CID)?`<a href="https://pubchem.ncbi.nlm.nih.gov/compound/${m.CID}" target="_blank" rel="noopener">${m.CID}</a>`:'Not supplied'}</dd><dt>Unit / weight basis</dt><dd>Not supplied</dd></dl>${p?.negativeCount?'<p class="recordwarning">This pair includes negative source values. They are retained for audit and need source verification; do not treat them as validated concentrations.</p>':''}<p class="help">Range describes source rows, not a confidence interval. Duplicates remain; row counts are not independent studies. ${v===null?'No numeric record does not establish absence.':v===0?'A zero summary does not establish absence; some contributing rows may be positive.':''}</p><details class="rule"><summary>Compound labels and identity</summary><p>${m.aliases.map(esc).join('; ')}</p><p class="help">Only capitalization/whitespace variants with the same CID are combined. Missing-CID labels form separate groups. Derivatives and alternate spellings remain separate unless they meet that rule.</p></details><details open class="rule"><summary>Contributing CSV records (${rr.length})</summary><p class="help">Record # is 1-based after the header. Exact numeric source values and original compound labels are preserved.</p><div class="recordscroll"><table><thead><tr><th>Record #</th><th>Cmpd_Val</th><th>Original label</th></tr></thead><tbody>${rr.map(r=>`<tr><td>${r[0]}</td><td>${r[1]===null?'blank':r[1]}</td><td>${esc(m.aliases[r[2]])}</td></tr>`).join('')||'<tr><td colspan="3">No source record.</td></tr>'}</tbody></table></div></details><p class="help">Source: ${DATA.audit.source}. Original study references, units and detection-limit flags are not supplied. No dietary or health claim is made.</p>`;
}
function pin(id,on){if(on)pins.add(id);else pins.delete(id);renderPins()}
function renderPins(){let box=$('comparebox');box.classList.toggle('hidden',view==='a');let fs=foods.filter(f=>pins.has(f.id));box.innerHTML=`<div class="cardhead"><div><h2>Pinned food comparison</h2><p class="muted scale">${fs.length} selected · ${statname()} source values · unit unconfirmed · pins persist across filters</p></div><button class="subtle" onclick="pins.clear();render()">Clear pins</button></div>`+(fs.length?`<div class="matrixscroll"><table><thead><tr><th>Food description</th>${columns.map(c=>`<th>${esc(label(c))}</th>`).join('')}</tr></thead><tbody>${fs.map(f=>`<tr><th class="rowlabel">${esc(f.name)}</th>${columns.map(c=>`<td style="padding:8px">${fmt(value(f,c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="help">Pin foods using matrix checkboxes to compare your selected compounds.</p>')}
let exportUrl=null;
function exportCSV(){
 let fs=visible(),cs=view==='a'?[focus]:columns,rows=[['food_description','compound_group','pubchem_cid','source_labels','summary_method','summary_value','min','max','source_row_count','numeric_row_count','source_record_numbers','unit_status','weight_basis','source_file']];
 for(let f of fs)for(let c of cs){let p=pair(f,c);rows.push([f.name,label(c),compounds[c].CID,compounds[c].aliases.join('|'),statkey(),value(f,c)??'',p?.stats.min??'',p?.stats.max??'',records(f,c).length,p?.numericCount??0,records(f,c).map(r=>r[0]).join('|'),'unconfirmed','not supplied',DATA.audit.source])}
 let csv=rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n');
 if(exportUrl)URL.revokeObjectURL(exportUrl);exportUrl=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 $('export-download').href=exportUrl;$('export-download').download='foodscope-'+view+'-full-course-data.csv';$('export-text').value=csv;$('export-panel').classList.remove('hidden');announce(`CSV ready: ${fs.length} food rows × ${cs.length} compound(s). Choose Download CSV or Copy CSV.`);
}
async function copyCSV(){try{await navigator.clipboard.writeText($('export-text').value);announce('CSV copied to clipboard.')}catch(error){$('export-text').focus();$('export-text').select();announce('Copy permission unavailable. The CSV is selected; use your browser Copy command.')}}

$('compound-search').addEventListener('input',showCompoundResults);$('compound-search').addEventListener('focus',showCompoundResults);$('compound-search').addEventListener('keydown',compoundKey);
document.addEventListener('click',event=>{if(!$('compound-picker').contains(event.target))closeResults()});
window.addEventListener('hashchange',()=>{let v=location.hash==='#design-b'?'b':'a';if(v!==view)setView(v)});
syncSearch();render();
