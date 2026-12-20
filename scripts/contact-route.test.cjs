const assert = require('node:assert/strict')
const Module = require('node:module')
let delivery = { data: null, error: { name: 'provider_failure' } }
let calls = 0
let sent, sentOptions
const load = Module._load
Module._load = function(name, ...args) {
  if (name === 'resend') return { Resend: class { constructor() { this.emails = { send: async (payload, options) => { calls++; sent = payload; sentOptions = options; return delivery } } } } }
  return load.call(this, name, ...args)
}
process.env.RESEND_API_KEY = 'local-mocked-test-key'
delete process.env.CONTACT_EMAIL_TO
const { POST } = require('../src/app/api/contact/route.ts')
const request = (body) => new Request('http://localhost/api/contact', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) })
;(async () => {
  const invalid = await POST(request({ name:'Test' }))
  assert.equal(invalid.status, 400)
  assert.equal(calls, 0)
  const missingEmail = await POST(request({ name:'Test <script>', phone:'0000000', message:'Test & question' }))
  assert.equal(missingEmail.status, 400)
  assert.equal((await missingEmail.json()).error, 'Vantar netfang. Sláðu inn netfangið þitt svo við getum svarað þér.')
  assert.equal(calls, 0)
  const badEmail = await POST(request({ name:'Test', email:'ekki-netfang', phone:'0000000', message:'Test' }))
  assert.equal(badEmail.status, 400)
  assert.equal((await badEmail.json()).error, 'Netfang er ekki gilt. Athugaðu að það sé t.d. nafn@dæmi.is')
  assert.equal(calls, 0)
  const rejected = await POST(request({ name:'Test <script>', email:'customer@example.com', phone:'0000000', message:'Test & question' }))
  assert.equal(rejected.status, 502)
  assert.equal((await rejected.json()).ok, undefined)
  assert.equal(sent.replyTo, 'customer@example.com')
  assert.equal(sent.from, 'Eðalkaup Vefur <fyrirspurn@edalkaup.is>')
  assert.equal(sent.html.includes('&lt;script&gt;'), true)
  assert.equal(sent.html.includes('Test &amp; question'), true)
  assert.equal(sent.html.includes('customer@example.com'), true)
  delivery = { data:{id:'fake'}, error:null }
  const uniqueId = '993c65d3-5288-4fcd-a310-c87dbbf381a2'
  const compare = request({ name:'Test', email:'shopper@example.com', message:'Mocked comparison', source:'samanburdur' })
  compare.headers.set('Idempotency-Key', uniqueId)
  assert.equal((await POST(compare)).status, 200)
  assert.deepEqual(sentOptions, { idempotencyKey: 'public-contact/' + uniqueId })
  assert.match(sent.subject, /samanburður bíla/)
  const alternative = request({ name:'Test', email:'shopper@example.com', message:'Mocked alternatives', source:'eldri_auglysing' })
  alternative.headers.set('Idempotency-Key', 'not-an-id')
  assert.equal((await POST(alternative)).status, 200)
  assert.equal(sentOptions, undefined)
  assert.match(sent.subject, /eldri auglýsing/)
  const accepted = await POST(request({ name:'Test', email:'customer@example.com', message:'Mocked only' }))
  assert.equal(accepted.status, 200)
  assert.equal((await accepted.json()).ok, true)
  assert.equal(sent.replyTo, 'customer@example.com')
  assert.equal(sent.to, 'sigurdur@edalkaup.is')
  assert.equal(calls, 4)
  const base = { name:'Kaupandi', email:'test@example.com', message:'Skoða tilboð\nA & B <próf>' }
  for (const [source, label] of [['edaldekk','Eðaldekk'], ['edalpartar','Eðalpartar']]) {
    const quote = await POST(request({ ...base, source, car:'Untrusted extra', carUrl:'https://www.edalkaup.is/extra' }))
    assert.equal(quote.status, 200)
    assert.equal(sent.subject, '[' + label + '] Tilboðsbeiðni frá Kaupandi')
    assert.ok(sent.html.includes('<strong>Vefur:</strong> ' + label))
    assert.ok(sent.html.includes('Skoða tilboð<br/>A &amp; B &lt;próf&gt;'))
    assert.ok(!sent.html.includes('Untrusted extra'))
    assert.equal(sent.to, 'sigurdur@edalkaup.is')
    assert.equal(sent.replyTo, base.email)
  }
  const invalidHeader = await POST(request({ ...base, name:'bad\naddress' }))
  assert.equal(invalidHeader.status, 400)
  const overLimit = await POST(request({ ...base, message: 'x'.repeat(4001) }))
  assert.equal(overLimit.status, 400)
  assert.equal(calls, 6)
  delivery = { data:null, error:null }
  const unconfirmed = await POST(request(base))
  assert.equal(unconfirmed.status, 502)
  assert.equal((await unconfirmed.json()).ok, undefined)
  console.log('Contact route validation, provider failure and mocked success passed; no email sent')
})().catch(error => { console.error(error); process.exitCode = 1 })
