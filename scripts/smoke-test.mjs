import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const base = process.env.API_URL || 'http://localhost:3001';
const email = `review-${randomUUID()}@example.test`;
const password = randomUUID();
let token;
async function request(path, options = {}) {
  return fetch(base + path, { redirect:'manual', ...options, headers: { 'Content-Type': 'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {}), ...options.headers } });
}
try {
  assert.equal((await request('/health')).status, 200);
  assert.equal((await request('/auth/me')).status, 401);
  const signup = await request('/auth/signup', {method:'POST',body:JSON.stringify({name:'Synthetic Reviewer',email,password})});
  assert.equal(signup.status,201);
  token=(await signup.json()).token;
  assert.equal((await request('/auth/me')).status,200);
  const create=await request('/',{method:'POST',body:JSON.stringify({url:'https://example.com/reviewer',customAlias:randomUUID().replaceAll('-', '').slice(0, 12)})});
  assert.equal(create.status,201);
  const link=await create.json();
  const resolved=await request('/'+encodeURIComponent(link.short));
  assert.equal(resolved.status,308);
  assert.equal(resolved.headers.get('location'),'https://example.com/reviewer');
  const links=await request('/my/links');
  assert.equal(links.status,200);
  console.log('Passed: health, rejected anonymous access, signup, session, custom link, redirect, link history.');
} finally {
  if(token) {
    const response=await request('/auth/me',{method:'DELETE'});
    assert.equal(response.status,204);
    assert.equal((await request('/auth/me')).status,401);
    console.log('Passed: account deletion invalidates the session.');
  }
}
