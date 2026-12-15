import os
import pathlib
from playwright.sync_api import sync_playwright
path=pathlib.Path(__file__).with_name('index.html').resolve().as_uri()+'?test=1'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1000,'height':620})
 errs=[]; page.on('pageerror',lambda e:errs.append(str(e)));page.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' else None)
 page.goto(path);page.wait_for_function('window.kadamtala?.stats.triangles > 1000',timeout=28000)
 page.get_by_role('button',name='Walk').click();page.locator('canvas').click(position={'x':440,'y':400});page.keyboard.down('w');page.wait_for_function('kadamtala.pos[0]>-80.66',timeout=28000);page.keyboard.up('w');print('moved',page.evaluate('kadamtala.pos'))
 assert page.evaluate('kadamtala.probe(-74,-3) && kadamtala.probe(-68.4,-4.4) && kadamtala.probe(-41.5,19.4) && kadamtala.probe(-35,27.5) && !kadamtala.probe(-32.05,27.5) && !kadamtala.probe(-35,34)')
 page.get_by_role('button',name='Night').click();page.evaluate('kadamtala.setCamera(-35,29.3,0)');page.wait_for_function('kadamtala.echo')
 page.locator('canvas').click(position={'x':450,'y':380});page.keyboard.down('w')
 page.wait_for_function('kadamtala.pos[1] > 33.25', timeout=28000);page.keyboard.up('w');assert page.evaluate('kadamtala.visited')
 page.get_by_role('button',name='Day').click();assert page.evaluate('kadamtala.echo')
 page.locator('canvas').click(position={'x':450,'y':380});page.keyboard.down('s');page.wait_for_function('!kadamtala.echo', timeout=28000);page.keyboard.up('s')
 assert not errs,errs
 print('desktop OK',page.evaluate('JSON.stringify(kadamtala.stats)'))
 page.close()
 m=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 m.goto(path);m.wait_for_function('window.kadamtala?.stats.triangles > 1000')
 m.get_by_role('button',name='Walk').tap();assert m.get_by_role('button',name='Forward').is_visible()
 m.get_by_role('button',name='Night').tap();m.wait_for_function('kadamtala.echo');print('mobile OK')
 def check(button,x,z,side):
  m.get_by_role('button',name='Night').tap()
  m.evaluate('(p)=>kadamtala.setCamera(...p)',[x,z,0])
  m.wait_for_function('kadamtala.echo && kadamtala.probe(...kadamtala.pos)')
  m.get_by_role('button',name=button,exact=True).tap()
  m.wait_for_function('kadamtala.mode!==(2)')
  m.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
  assert m.evaluate('kadamtala.echo && kadamtala.probe(...kadamtala.pos)'), (button,x,z,m.evaluate('[kadamtala.echo,kadamtala.pos]'))
  axis='ArrowLeft' if side<0 else 'ArrowRight'
  if side:
   kb=m.keyboard;kb.down(axis)
   try: m.wait_for_function('!kadamtala.echo && kadamtala.probe(...kadamtala.pos)',timeout=9000)
   finally: kb.up(axis)
  else:
   m.keyboard.down('ArrowDown')
   try: m.wait_for_function('!kadamtala.echo && kadamtala.probe(...kadamtala.pos)',timeout=9000)
   finally:m.keyboard.up('ArrowDown')
 for v in ('Day','Dusk'):
  check(v,-36.4,31.69,-1);check(v,-33.6,31.69,1);check(v,-35,34.1,0)
 b.close()
