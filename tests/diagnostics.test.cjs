const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { Diagnostics, errorCode } = require('../electron/diagnostics.cjs');
test('diagnostics report safe codes without exception payloads',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mixdesk-diagnostics-'));
 try {
  const log=new Diagnostics(dir);const error=new Error('https://example.com/?access_token=synthetic-secret');error.code='ENOSPC';
  log.record('player:prepare',error);await log.pending;
  const body=await fs.readFile(log.file,'utf8');assert.equal(body.includes('synthetic-secret'),false);assert.equal(body.includes('https:'),false);
  assert.equal(log.report({app:'test'}).errors[0].code,'DISK_FULL');assert.equal(errorCode(new SyntaxError('sensitive')),'INVALID_DATA');
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
