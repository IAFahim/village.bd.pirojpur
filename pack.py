import xml.etree.ElementTree as E
import sys,json
xml=E.parse(sys.argv[1]).getroot()
n={o.get('id'):[round((float(o.get('lon'))-89.95863529653963)*102780,2),round((22.620649497590605-float(o.get('lat')))*110740,2)] for o in xml.findall('node')}
out={k:[] for k in ('road','canal','water','building')}
for w in xml.findall('way'):
 t={a.get('k'):a.get('v') for a in w.findall('tag')}
 ps=[n[a.get('ref')] for a in w.findall('nd')]
 k='road' if 'highway' in t else 'canal' if t.get('waterway')=='canal' else 'water' if t.get('natural')=='water' else 'building' if 'building' in t else None
 if not k: continue
 if k in ('road','canal'):
  run=[]
  for a,b in zip(ps,ps[1:]):
   if max(a[0],b[0])<-620 or min(a[0],b[0])>620 or max(a[1],b[1])<-550 or min(a[1],b[1])>550:
    if run: out[k].append([w.get('id'),t,run]);run=[]
   else:
    if not run:run=[a]
    run.append(b)
  if run:out[k].append([w.get('id'),t,run])
 else:
  if not any(abs(x)<620 and abs(z)<550 for x,z in ps): continue
  out[k].append([w.get('id'),t,ps])
print('const mapData='+json.dumps(out,separators=(',',':'))+';')
