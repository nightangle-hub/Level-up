const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

async function main() {
  const config = JSON.parse(execFileSync('supabase', ['status', '-o', 'json'], { encoding:'utf8' }));
  const url = new URL(config.API_URL);
  assert.equal(url.origin, 'http://127.0.0.1:54321', 'Only the disposable CI stack may run this test');
  const anon = config.ANON_KEY;
  const service = config.SERVICE_ROLE_KEY;
  assert(anon && service);
  async function request(endpoint, { token=anon, key=anon, method='GET', body } = {}) {
    const response = await fetch(new URL(endpoint, url), {
      method, headers:{ apikey:key, Authorization:'Bearer '+token, 'Content-Type':'application/json' },
      body:body === undefined ? undefined : JSON.stringify(body), signal:AbortSignal.timeout(10000)
    });
    return { ok:response.ok, status:response.status, data:await response.json().catch(()=>null) };
  }
  function success(response, label) {
    assert(response.ok, label+' returned '+response.status);
    return response.data;
  }
  async function user(label) {
    const email = label+'-'+randomUUID()+'@example.invalid', password = randomUUID();
    const created = success(await request('/auth/v1/admin/users', {
      method:'POST', key:service, token:service, body:{ email,password,email_confirm:true }
    }), 'Create synthetic account');
    const session = success(await request('/auth/v1/token?grant_type=password', {
      method:'POST', body:{email,password}
    }), 'Sign in synthetic account');
    assert.equal(created.id,session.user.id);
    return {id:created.id,token:session.access_token};
  }
  const owner = await user('owner');
  const other = await user('other');
  execFileSync('docker', ['exec','-i','supabase_db_raikiba-isolation-ci','psql','-U','postgres','-d','postgres',
    '-v','ON_ERROR_STOP=1','-v','owner_id='+owner.id], {
      input:readFileSync(path.join(__dirname,'supabase-isolation.sql')),stdio:['pipe','ignore','inherit']
    });

  const asset = { fixture:'private synthetic content' };
  const assetPath = '/storage/v1/object/private/content.json';
  success(await request(assetPath,{method:'POST',key:service,token:service,body:asset}), 'Seed private fixture');
  const readPath = '/storage/v1/object/authenticated/private/content.json';
  const signPath = '/storage/v1/object/sign/private/content.json';
  assert.deepEqual(success(await request(readPath,{token:owner.token}), 'Owner media read'),asset);
  assert(success(await request(signPath,{method:'POST',token:owner.token,body:{expiresIn:60}}), 'Owner media signing').signedURL);
  for (const token of [other.token,anon]) {
    assert(!(await request(readPath,{token})).ok,'Private read must be denied');
    assert(!(await request(signPath,{method:'POST',token,body:{expiresIn:60}})).ok,'Private signing must be denied');
  }
  assert(!(await request('/storage/v1/object/public/private/content.json')).ok,'Public path must be denied');

  const savePath = '/rest/v1/saves?select=user_id,envelope,version';
  const historyPath = '/rest/v1/save_versions?select=user_id,envelope,version';
  const push = (token, marker, base) => request('/rest/v1/rpc/push_save', {
    token, method:'POST', body:{p_envelope:{marker},p_base_version:base,p_device:'CI',p_archive:true}
  });
  for (let attempt=0; attempt<20; attempt++) {
    if ((await request(savePath,{token:owner.token})).ok) break;
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  assert.deepEqual(success(await push(owner.token,'owner-v1',null),'Owner save'),{ok:true,version:1});
  assert.deepEqual(success(await push(owner.token,'owner-v2',1),'Owner archive'),{ok:true,version:2});
  assert.deepEqual(success(await push(other.token,'other-v1',null),'Other account save'),{ok:true,version:1});
  assert.deepEqual(success(await push(other.token,'other-v2',1),'Other account archive'),{ok:true,version:2});
  assert(!(await push(anon,'anonymous',null)).ok, 'Anonymous save must be denied');
  for (const [account,marker] of [[owner,'owner'],[other,'other']]) {
    const saves=success(await request(savePath,{token:account.token}),'Own save read');
    const history=success(await request(historyPath,{token:account.token}),'Own history read');
    assert.deepEqual(saves,[{user_id:account.id,envelope:{marker:marker+'-v2'},version:2}]);
    assert.deepEqual(history,[{user_id:account.id,envelope:{marker:marker+'-v1'},version:1}]);
  }
  function deniedOrEmpty(result) {
    assert(result.ok ? Array.isArray(result.data) && result.data.length===0 : [401,403].includes(result.status));
  }
  deniedOrEmpty(await request(savePath));
  deniedOrEmpty(await request(historyPath));
  deniedOrEmpty(await request(savePath+'&user_id=eq.'+owner.id,{token:other.token}));
  const directWrite = await request('/rest/v1/saves',{
    method:'POST',token:other.token,body:{user_id:owner.id,envelope:{marker:'rejected'}}
  });
  assert([401,403].includes(directWrite.status),'RLS must reject direct writes');
  console.log('PASS separate Supabase sessions: own saves and history, private read and signing, cross-account and anonymous denials');
}
main().catch(error=>{ console.error(error.message); process.exitCode=1; });
