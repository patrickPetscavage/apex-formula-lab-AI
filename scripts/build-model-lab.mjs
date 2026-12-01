import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'apex-model-lab-'));
try{
 for(const folder of ['lib','lib/sim'])for(const file of fs.readdirSync(folder)){if(!file.endsWith('.ts'))continue;const source=path.join(folder,file),dest=path.join(tmp,folder,file.replace(/\.ts$/,'.js'));let code=ts.transpileModule(fs.readFileSync(source,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;code=code.replace(/require\("(\.[^"]+\.json)"\)/g,(_,p)=>`require(${JSON.stringify(path.resolve(path.dirname(source),p))})`).replace(/require\("zod"\)/g,`require(${JSON.stringify(req.resolve('zod'))})`);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,code);}
 const {validateArchive}=req(path.join(tmp,'lib/fastf1.js')),{collectPredictionRows,validateModel}=req(path.join(tmp,'lib/racePrediction.js')),{validateLabEvidence,recomputeHeldOut}=req(path.join(tmp,'lib/modelLab.js'));
 const dir='public/data/fastf1/',read=n=>JSON.parse(fs.readFileSync(dir+n+'.json','utf8')),model=validateModel(read('starter-model')),evaluation=read('starter-evaluation'),benchmark=read('model-benchmark');
 const manifest={schema:'apex-model-lab-1',cutoff:model.cutoff,modelVersion:model.version,modelCreatedAt:model.createdAt,datasets:model.datasets.map(d=>{const a=validateArchive(read(d.id)),role=Object.keys(model.split).find(k=>model.split[k].includes(a.id));return {id:a.id,date:a.date,provider:a.provenance.provider,source:a.provenance.source,rights:a.provenance.rights,hash:a.contentHash,rawRows:a.laps.length,eligibleRows:collectPredictionRows([a]).length,role};})};
 validateLabEvidence(model,manifest,evaluation,benchmark);const check=recomputeHeldOut(model,evaluation);if(check.maxDifference>1e-8)throw Error('Stored predictions differ from the shared prediction function');
 fs.writeFileSync(dir+'model-lab.json',JSON.stringify(manifest));console.log({datasets:manifest.datasets.length,rawLaps:manifest.datasets.reduce((s,d)=>s+d.rawRows,0),eligibleLaps:manifest.datasets.reduce((s,d)=>s+d.eligibleRows,0),heldOut:check});
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
