import TestRunner from 'test-runner'
import LocalWebServer from 'local-web-server'
import assert from 'assert'

const a = assert.strict
const tom = new TestRunner.Tom()

tom.test('basic', async function () {
  const port = 9000 + this.index
  const ws = await LocalWebServer.create({
    port,
    directory: 'test/fixture'
  })
  const response = await fetch(`http://localhost:${port}/one.txt`)
  ws.server.close()
  const body = await response.text()
  a.equal(body, 'one\n')
})

tom.test('custom 404 preserves the status and existing files', async function () {
  const port = 9000 + this.index
  const ws = await LocalWebServer.create({
    port,
    directory: 'test/fixture',
    notFound: 'one.txt'
  })
  try {
    const missing = await fetch(`http://localhost:${port}/missing`)
    a.equal(missing.status, 404)
    a.equal((await missing.text()).trim(), 'one')
    const existing = await fetch(`http://localhost:${port}/one.txt`)
    a.equal(existing.status, 200)
    const json = await fetch(`http://localhost:${port}/missing`, { headers: { accept: 'application/json' } })
    a.equal(await json.text(), 'Not Found')
  } finally {
    ws.server.close()
  }
})

export default tom
