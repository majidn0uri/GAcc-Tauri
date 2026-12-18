import pymupdf,json,unicodedata,os
from pathlib import Path
D=Path(os.environ.get('GACC_EVIDENCE_DIR',Path.cwd()));results=[]
for r in json.loads((D/'after-results.json').read_text()):
 doc=pymupdf.open(D/r['file']);texts=[unicodedata.normalize('NFKC',p.get_text())for p in doc];ident=[r['code']in t for t in texts];demo=['نمایشی'in t for t in texts];assert all(ident),(r['file'],ident);assert all(demo),(r['file'],demo)
 if r['tab']=='rows':
  assert len(doc)>1
  full='\n'.join(texts)
  for i in range(1,121):assert full.count(f'PRINT_ROW_{i:03}')==1,(r['file'],i)
 for i,p in enumerate(doc):
  spans=[s for b in p.get_text('dict')['blocks']if 'lines'in b for l in b['lines']for s in l['spans']]
  idspans=[s for s in spans if r['code']in s['text']];assert idspans;assert min(s['bbox'][1]for s in idspans)<40,(r['file'],i,'identity must be in reserved top margin')
 if r['tab']=='rows'and r['code']=='BGT-AGR-01':doc[1].get_pixmap(matrix=pymupdf.Matrix(1.2,1.2)).save(D/f'after-{r["stack"]}-page2.png')
 results.append({'file':r['file'],'pages':len(doc),'identityPerPage':ident,'demoPerPage':demo,'unique120Rows':r['tab']=='rows'})
(D/'after-pdf-verification.json').write_text(json.dumps(results,indent=2));print(json.dumps({'pdfs':len(results),'pages':sum(r['pages']for r in results),'allPass':True}))
