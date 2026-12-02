const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Store } = require('../electron/store.cjs');
test('public settings never expose secrets; logout removes ciphertext', async () => {
 const dir = fs.mkdtempSync(path.join(os.tmpdir(),'mixdesk-test-'));
 try {
  const crypto = {isEncryptionAvailable:() => true, getSelectedStorageBackend:() => 'gnome_libsecret', encryptString:s => Buffer.from(s.split('').reverse().join('')),decryptString:b => b.toString().split('').reverse().join('')};
  const store = new Store(dir,crypto); await store.secret('token','sensitive');
  assert.equal(store.readSecret('token'),'sensitive'); assert.equal(store.public().token,undefined);
  assert.equal(fs.readFileSync(store.file,'utf8').includes('sensitive'),false);
  await store.secret('token',''); assert.equal(store.public().authenticated,false);
  const noEncryption = new Store(dir,{isEncryptionAvailable:() => false});
  assert.throws(() => noEncryption.secret('token','sensitive'),/ENCRYPTION_UNAVAILABLE/);
 } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
test('invalid settings are recovered and concurrent saves do not lose fields', async () => {
 const dir = fs.mkdtempSync(path.join(os.tmpdir(),'mixdesk-settings-'));
 try {
  fs.writeFileSync(path.join(dir,'settings.json'),'null');
  const store = new Store(dir,{});
  assert.equal(store.public().language,'pl');
  assert.ok(fs.readdirSync(dir).some(name=>name.includes('.invalid-')));
  await Promise.all([store.save({theme:'light'}),store.save({language:'en'}),store.save({volume:42})]);
  assert.equal(store.public().theme,'light'); assert.equal(store.public().language,'en'); assert.equal(store.public().volume,1);
  await store.save({language:'invalid',history:[null,{}, {url:'file:///bad'}],positions:{'file:///bad':42}});
  const restored = new Store(dir,{}).public();
  assert.equal(restored.language,'pl'); assert.deepEqual(restored.history,[]); assert.deepEqual(restored.positions,{});
 } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
