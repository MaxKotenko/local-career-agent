import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalUrl,validateJob,matchJob,openDb,ingest,digest,formatDigest,splitTelegram,localExplain} from './career-agent.mjs';
const profile={country:'Kazakhstan',targetRoles:['bookkeeper'],skills:['QuickBooks','reconciliation'],excludedPhrases:['us only'],maxExperienceYears:2};
const job={title:'Junior Bookkeeper',company:'Fictional Ledger',description:'Fully remote worldwide. QuickBooks reconciliation. 1 year of experience.',location:'Worldwide',url:'https://example.com/jobs/1?utm_source=test'};
test('removes tracking without removing meaningful URL params',()=>{
  assert.equal(canonicalUrl('https://example.com/jobs?id=42&utm_medium=email#top'),'https://example.com/jobs?id=42');
  assert.throws(()=>canonicalUrl('javascript:alert(1)'));
});
test('scores relevant worldwide roles',()=>{
  const m=matchJob(job,profile); assert.equal(m.geo,'potentially eligible'); assert.equal(m.recommended,true);
  assert.equal(m.score,79); assert.equal(m.experience,1);
});
test('geo restriction overrides generic remote or worldwide wording',()=>{
  assert.equal(matchJob({...job,description:'Remote worldwide, US only.'},profile).geo,'excluded');
});
test('remote is not proof of worldwide hiring',()=>{
  const m=matchJob({...job,description:'Remote QuickBooks bookkeeper',location:'United States'},profile);
  assert.equal(m.geo,'unconfirmed'); assert.equal(m.recommended,false);
});
test('on-site is not a confirmed match',()=>{
  assert.equal(matchJob({...job,description:'Office based',location:'Kazakhstan'},profile).geo,'not remote');
});
test('duplicate links and repeat descriptions are excluded',()=>{
  const db=openDb(':memory:');
  try{
    assert.deepEqual(ingest(db,[job,job,{...job,url:'https://example.org/other'}]),{added:1,duplicates:2});
    assert.equal(digest(db,profile).length,1); assert.match(formatDigest(digest(db,profile)),/QuickBooks/);
  }finally{db.close();}
});
test('invalid batch fails before writing',()=>{
  const db=openDb(':memory:');
  try{
    assert.throws(()=>ingest(db,[job,{title:'bad'}]));
    assert.equal(digest(db,profile).length,0);
  }finally{db.close();}
});
test('unconfirmed vacancies only included when explicitly requested',()=>{
  const db=openDb(':memory:');
  try{
    ingest(db,[{...job,description:'Remote bookkeeper QuickBooks',location:'Canada'}]);
    assert.equal(digest(db,profile).length,0);
    assert.equal(digest(db,profile,24,true).length,1);
  }finally{db.close();}
});
test('Telegram chunks are UTF-16 safe',()=>{
  const s='🌟'.repeat(3000); const chunks=splitTelegram(s);
  assert.equal(chunks.join(''),s); assert.ok(chunks.every(c=>c.length<=3500));
});
test('Ollama rejects remote endpoints',async()=>{
  await assert.rejects(localExplain(job,profile,'fake','https://example.com'),/localhost/);
});
