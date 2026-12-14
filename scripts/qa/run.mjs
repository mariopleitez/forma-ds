import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { audit } from './audit.mjs'
import { interactions } from './interactions.mjs'

const out='output/playwright/qa'
mkdirSync(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:0},logLevel:'error'})
const url=server.resolvedUrls.local[0]
const selected=process.argv.slice(2)
const engines={chromium,firefox,webkit}
const names=selected.filter(name=>name in engines)
const mode=selected.includes('audit')?'audit':selected.includes('flows')?'flows':'full'

async function run(name){
  const browser=await engines[name].launch({timeout:25000})
  const results={name,version:browser.version(),mode,layouts:0,scans:0,passed:[],failures:[],issues:[],runtime:[],sizes:{}}
  const save=()=>writeFileSync(out+'/'+name+'-'+mode+'.json',JSON.stringify(results,null,2))
  const context=await browser.newContext({viewport:{width:1280,height:900},locale:'en-US'})
  const page=await context.newPage()
  page.setDefaultTimeout(4000)
  page.on('pageerror',e=>results.runtime.push(String(e)))
  page.on('console',msg=>{if(msg.type()==='error')results.runtime.push(msg.text())})
  const visit=async route=>{
    await page.goto(url+'#'+route)
    await page.waitForFunction(r=>location.hash==='#'+r && document.querySelector('main h1')&&document.title.startsWith(document.querySelector('header strong').innerText+' ·'),route)
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))})
  }
  const screenshot=async (label,options={})=>page.screenshot({path:out+'/'+name+'-'+label+'.png',animations:'disabled',...options})
  const test=async (label,fn)=>{
    try{await fn();results.passed.push(label)}
    catch(e){
      results.failures.push({label,error:String(e.stack||e).slice(0,1000)})
      await screenshot('failed-'+results.failures.length).catch(()=>{})
      await page.goto(url)
    }
  }
  const env={name,page,context,url,results,save,screenshot,visit,test,out}
  try{
    if(mode!=='flows')await audit(env)
    if(mode!=='audit')await interactions(env)
  }catch(e){results.failures.push({label:'runner',error:String(e.stack||e)})}
  finally{
    save()
    const problems=results.failures.length+results.issues.length+results.runtime.length
    console.log(name,results.version,results.layouts+' layout checks, '+results.scans+' axe scans, '+results.passed.length+' flow groups passed, '+problems+' findings')
    if(problems)process.exitCode=1
    await browser.close()
  }
}
try{for(const name of names.length?names:['chromium','webkit']) await run(name)}
finally{await server.close()}
