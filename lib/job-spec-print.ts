import { layoutModel, type JobSpec, type LayoutPart } from './job-spec';
import type { WoFormatDefinition } from './marketing-api';

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export interface JobPrintInfo { companyName: string; customer: string; woNumber: string; jobNumber: string; equipment: string; date: string; equipmentNo: string; deliveryDate: string; fat?: string; revision?: number; approvedBy?: string }

const fmtDate = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split('-').reverse().join('-') : v);
const partsHtml = (parts: LayoutPart[]) => parts.map((p) => (p.bold ? `<b>${esc(p.text)}</b>` : esc(p.text))).join('') || '&nbsp;';

// ponytail: AP only for now (APEQ is creating its own formats); header text is the one in the AP Word work order.
const HEADER = { company: 'Aureole Pharma Pvt. Ltd.', address: 'Address -Plot No. B – 61, Malegaon MIDC, Tal - Sinnar, Dist. - Nashik 422 113 Maharashtra, India', title: 'Title: - Machine Work Order (Domestic) –', rev: 'Rev.' };

/** The work order grid as table rows (one <tr> per row; each list line is its own row so long lists can break across pages). */
export function gridRowsHtml(def: WoFormatDefinition, spec: JobSpec): { cols: number; widths: number[]; rows: string[] } {
  const m = layoutModel(def, spec);
  const rows: string[] = [];
  for (const r of m.rows) {
    if (r.k === 'head') rows.push(`<tr data-k="head"><td class="head" colspan="${m.cols}">${partsHtml(r.parts)}</td></tr>`);
    else if (r.k === 'banner') rows.push(`<tr data-k="head"><td class="banner" colspan="${m.cols}">${partsHtml(r.parts)}</td></tr>`);
    else if (r.k === 'cells') rows.push(`<tr>${r.cells.map((c) => `<td colspan="${c.span}">${partsHtml(c.parts)}</td>`).join('')}</tr>`);
    else {
      rows.push(`<tr data-k="head"><td class="head" colspan="${m.cols}">${esc(r.title)}</td></tr>`);
      const items = r.items.length ? r.items : [''];
      items.forEach((it, i) => rows.push(`<tr class="bl${i === items.length - 1 ? ' lastb' : ''}"><td colspan="${m.cols}">${it ? `<span class="dot">•</span>${esc(it)}` : '&nbsp;'}</td></tr>`));
    }
  }
  return { cols: m.cols, widths: m.widths, rows };
}

const CSS = `
  @page{size:A4;margin:0}
  *{box-sizing:border-box}
  body{margin:0;background:#e5e7eb;font:10pt/1.25 Arial,Helvetica,sans-serif;color:#000}
  .page{width:210mm;height:297mm;padding:14mm 19mm 12mm 19mm;margin:0 auto 6mm;background:#fff;overflow:hidden;position:relative}
  .hd{width:169.5mm;border-collapse:collapse;table-layout:fixed;margin-bottom:5mm}
  .hd td{border:1px dashed #000;padding:2mm 3mm;text-align:center;vertical-align:middle}
  .hd .r1 td{height:33mm} .hd .r2 td{height:16mm}
  .hd img{max-width:100%;max-height:30mm}
  .hd .co{font-weight:700;font-size:11pt;margin-bottom:6mm} .hd .ad{font-weight:700;font-size:10.5pt}
  .hd .tt{text-align:left;font-size:11pt}
  .meta{font-weight:700;font-size:12pt}
  .meta .date{text-align:right;margin-bottom:3mm} .meta .ln{margin-left:49mm;margin-bottom:2.5mm} .meta .dd{font-size:15pt;margin:0 0 1mm 49mm}
  table.grid{width:172mm;border-collapse:collapse;table-layout:fixed}
  .grid td{border:1px solid #000;padding:1.2mm 1.5mm;vertical-align:middle;font-size:10pt;word-wrap:break-word;overflow-wrap:anywhere}
  .grid td.head{text-align:center;font-weight:700;font-size:10.5pt}
  .grid td.banner{text-align:center;font-weight:700;font-size:13pt;padding:1.6mm}
  .grid tr.bl td{border-top:0;border-bottom:0;padding:.4mm 1.5mm .4mm 5mm;text-indent:-3.5mm}
  .grid tr.bl .dot{display:inline-block;width:3.5mm;text-indent:0}
  .grid tr.lastb td{border-bottom:1px solid #000;padding-bottom:12mm}
  .grid tr.endpage td{border-bottom:1px solid #000}
  .grid tr.startpage td{border-top:1px solid #000}
  @media print{body{background:#fff}.page{margin:0;page-break-after:always;break-after:page}.page:last-child{page-break-after:auto;break-after:auto}}
`;

// Runs inside the print window. Splits the grid rows into A4 pages (works in every browser, no CSS page counters needed),
// repeats the header with "Page n of N", keeps a heading together with the row after it, then opens the print dialog.
const PAGINATE = `(function(){
  function mm(){var d=document.createElement('div');d.style.cssText='position:absolute;visibility:hidden;height:100mm;width:1px';document.body.appendChild(d);var p=d.offsetHeight/100;document.body.removeChild(d);return p}
  function run(){
    var U=mm(), src=document.getElementById('src'), rows=[].slice.call(src.querySelectorAll('tbody > tr'));
    var hdT=document.getElementById('hd-tpl'), metaT=document.getElementById('meta-tpl'), grid=document.getElementById('grid-tpl');
    var probe=document.createElement('div');probe.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';document.body.appendChild(probe);
    var h1=hdT.content.firstElementChild.cloneNode(true);probe.appendChild(h1);var hdH=h1.getBoundingClientRect().height;
    var m1=metaT.content.firstElementChild.cloneNode(true);probe.appendChild(m1);var metaH=m1.getBoundingClientRect().height;
    document.body.removeChild(probe);
    var heights=rows.map(function(r){return r.getBoundingClientRect().height});
    var avail=(297-14-12)*U-hdH-5*U-4, pages=[], cur=[], used=0, cap=avail-metaH;
    rows.forEach(function(r,i){
      var h=heights[i], need=h;
      if(r.getAttribute('data-k')==='head'&&rows[i+1])need+=heights[i+1];
      if(cur.length&&used+need>cap){pages.push(cur);cur=[];used=0;cap=avail}
      cur.push(r);used+=h;
    });
    if(cur.length)pages.push(cur);
    var host=document.getElementById('pages');host.innerHTML='';
    pages.forEach(function(rs,pi){
      var pg=document.createElement('div');pg.className='page';
      var hd=hdT.content.firstElementChild.cloneNode(true);hd.querySelector('.pn').textContent='Page '+(pi+1)+' of '+pages.length;pg.appendChild(hd);
      if(pi===0)pg.appendChild(metaT.content.firstElementChild.cloneNode(true));
      var t=grid.content.firstElementChild.cloneNode(true);var tb=t.querySelector('tbody');
      rs.forEach(function(r){tb.appendChild(r.cloneNode(true))});
      if(pi>0&&tb.firstElementChild)tb.firstElementChild.className+=' startpage';
      var last=tb.lastElementChild;if(last&&!/lastb/.test(last.className))last.className+=' endpage';
      pg.appendChild(t);host.appendChild(pg);
    });
    src.parentNode.removeChild(src);
    setTimeout(function(){window.print()},300);
  }
  if(document.readyState==='complete')run();else window.addEventListener('load',run);
})();`;

/** The filled work order as a print window (use "Save as PDF"), laid out like the standard Word work order. */
export function printJobWorkOrder(info: JobPrintInfo, def: WoFormatDefinition, spec: JobSpec): void {
  const g = gridRowsHtml(def, spec);
  const colgroup = `<colgroup>${g.widths.map((w) => `<col style="width:${w}%">`).join('')}</colgroup>`;
  const header = `<table class="hd"><colgroup><col style="width:17.7%"><col style="width:71.9%"><col style="width:10.4%"></colgroup>
    <tr class="r1"><td><img src="/work-order-logo.png" alt=""></td><td><div class="co">${esc(HEADER.company)}</div><div class="ad">${esc(HEADER.address)}</div></td><td><b class="pn">Page 1 of 1</b></td></tr>
    <tr class="r2"><td></td><td class="tt"><b>${esc(HEADER.title)}</b><br>Job No: ${esc(info.jobNumber)}</td><td>${esc(HEADER.rev)}: ${String(info.revision ?? 0).padStart(2, '0')}</td></tr></table>`;
  const meta = `<div class="meta"><div class="date">Date: ${esc(info.date)}</div><div class="ln">Work Order No: ${esc(info.woNumber)}</div><div class="ln">Job No: ${esc(info.jobNumber)}</div>
    <div class="ln">Equipment No.: ${esc(info.equipmentNo)}</div><div class="dd">Delivery Date: ${esc(fmtDate(info.deliveryDate))}</div>${info.fat ? `<div class="ln">FAT: ${esc(info.fat)}</div>` : ''}${info.approvedBy ? `<div class="ln">Approved by: ${esc(info.approvedBy)}</div>` : ''}</div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(info.jobNumber || 'Work order')}</title><style>${CSS}</style></head><body>
    <template id="hd-tpl">${header}</template>
    <template id="meta-tpl">${meta}</template>
    <template id="grid-tpl"><table class="grid">${colgroup}<tbody></tbody></table></template>
    <div id="src" style="position:absolute;left:-9999px;top:0;visibility:hidden"><table class="grid">${colgroup}<tbody>${g.rows.join('')}</tbody></table></div>
    <div id="pages"></div>
    <script>${PAGINATE}</script>
  </body></html>`;
  const w = window.open('', '_blank');
  if (!w) throw new Error('Allow pop-ups to print the work order');
  w.document.write(html);
  w.document.close();
}
