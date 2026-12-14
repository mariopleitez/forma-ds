import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const routes=['overview','foundations','colors','typography','spacing','elevation','icons','components','components/1','components/2','components/3','components/4','components/5','components/6','calendars','calendars/pickers','tables','layouts','layouts/1','layouts/2','layouts/3','motion','motion/presets','motion/timing','changelog']
const sizes=[[320,568],[360,800],[375,812],[390,844],[430,932],[568,320],[600,900],[620,900],[621,900],[720,1000],[721,1000],[768,1024],[844,390],[930,960],[931,960],[1024,768],[1050,850],[1051,850],[1130,850],[1131,850],[1280,800],[1440,900],[1920,1080],[2560,1440]]

function checkGeometry(){
  const issues=[]
  const root=document.documentElement
  if(root.scrollWidth>innerWidth+1)issues.push('Horizontal page overflow '+(root.scrollWidth-innerWidth))
  if(document.querySelectorAll('main h1').length!==1)issues.push('Main heading count')
  const selectors='button,a,summary,select,.field,.dt-top,.dt-tools,.dt-footer,.dt-controls,.dt-grid article,.hero-copy,.caption,.motion-caption,.controls,.task-card,.task-guide,.modal>div,.preview,.panel,.intro,.segments,.toolbar,.nav-content,.code pre,.swatches,.guide-body'
  for(const el of document.querySelectorAll(selectors)){
    if(!el.getClientRects().length||el.closest('[aria-hidden=true]')||el.closest('details:not([open]) > div'))continue
    const width=el.clientWidth
    const label=el.className||el.getAttribute('aria-label')||el.innerText.slice(0,24)
    if(width&&el.scrollWidth>width+2)issues.push('Clipped or scrolling content '+label+' +'+(el.scrollWidth-width))
    if(el.matches('button, a')&&el.clientHeight&&el.scrollHeight>el.clientHeight+2)issues.push('Vertical clipping '+label)
  }
  return issues
}
export async function audit({page,name,results,visit,screenshot,save}){
  await page.emulateMedia({reducedMotion:'reduce'})
  await visit('overview')
  if(name==='chromium')await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const scan=async label=>{
    const violations=await page.evaluate(async()=>{
      const {violations}=await window.axe.run(document,{resultTypes:['violations'],runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})
      return violations.map(v=>({rule:v.id,impact:v.impact,count:v.nodes.length,examples:v.nodes.slice(0,3).map(n=>[n.target.join(' '),n.failureSummary])}))
    })
    results.scans++
    for(const violation of violations) results.issues.push({label,...violation})
  }
  const passes=name==='chromium'?sizes:[sizes[0],sizes[3],sizes[5],sizes[11],sizes[14],sizes[20]]
  for(const [width,height] of passes){
    await page.setViewportSize({width,height})
    const dark=width===390||width===1440
    const theme=dark?'dark':'light'
    const toggle=page.getByRole('button',{name:'Switch to '+theme+' mode'})
    if(await toggle.isVisible())await toggle.click()
    for(const route of routes){
      await visit(route)
      const label=route+' '+width+'x'+height+' '+theme
      const errors=await page.evaluate(checkGeometry)
      results.layouts++
      if(errors.length)results.issues.push({label,errors:[...new Set(errors)]})
      if([320,390,1280].includes(width)&&['overview','icons','typography','components','components/1','components/2','components/3','components/6','calendars','layouts/3','layouts','tables','motion','motion/presets','motion/timing'].includes(route)){
        await screenshot(route.replace('/','-')+'-'+width,{fullPage:true})
      }
      if(name==='chromium'&&[390,1280].includes(width))await scan(label)
    }
    save()
  }
  if(name==='chromium'){
    for(const width of [375,1280]){
      await page.setViewportSize({width,height:800})
      for(const [route,action] of [['calendars/pickers','date'],['components/4','New project'],['tables','Display'],['tables','More actions for INV-1057'],['motion','Saving'],['overview','Export tokens'],['overview',width===375?'Open menu':'Keyboard shortcuts'],['overview','search']]){
        await visit(route)
        if(action==="Display"&&width===375)await page.getByRole("button",{name:"Table",exact:true}).click()
        if(action==='date')await page.getByRole('button',{name:/Reporting period/}).click()
        else if(action==='search')await page.keyboard.press('/')
        else await page.getByRole('button',{name:action,exact:true}).click()
        await scan(action+' '+width)
        await page.keyboard.press('Escape')
      }
    }
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
}
