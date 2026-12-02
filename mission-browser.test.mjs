// Run from repository root: npm install --no-save playwright && npx playwright install chromium
// Then: node mission-browser.test.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve(".");
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+sep))throw Error("invalid path");const data=await readFile(p);res.setHeader("Content-Type",extname(p)===".mjs"?"text/javascript":extname(p)===".html"?"text/html":"application/octet-stream");res.end(data)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1366,height:768},{width:1920,height:1080},{width:390,height:844}]){
 const page=await browser.newPage({viewport,acceptDownloads:true});const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/sim3.html");
 assert.equal(await page.locator("#world option").count(),24);assert.equal(await page.locator("#pkg option").count(),6);
 const moon=await page.locator("#world option").filter({hasText:/^Moon$/}).getAttribute("value");
 await page.selectOption("#world",moon);await page.selectOption("#pkg","A");
 for(const [id,value] of Object.entries({start:"20.56",duration:"8.92",angle:"100.60",throttle:"100"}))await page.fill("#"+id,value);
 await page.click("#add");await page.selectOption("#speed","100");await page.click("#run");
 assert.equal(await page.locator("#error").textContent(),"");assert.match(await page.locator("#status").textContent(),/WITHIN MODELED LOAD TARGET/);
 await page.locator("#instrumentPanel summary").click();
 for(const key of ["altitude","velocity","crew","fuel","thrust","energy","pressure","dynamic"])await page.selectOption("#graphKind",key);
 for(const id of ["flightCSV","eventCSV","csv","export"]){const [download]=await Promise.all([page.waitForEvent("download"),page.click("#"+id)]);assert.ok(download.suggestedFilename());}
 await page.fill("#notes","QA revision");await page.click("#saveNotes");
 await page.click("#reset");await page.screenshot({path:"sim3-qa-"+viewport.width+".png",fullPage:true});
 assert.deepEqual(errors,[]);console.log("Browser smoke passed",viewport);await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r))}
