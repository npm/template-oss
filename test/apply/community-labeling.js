const t = require('tap')
const setup = require('../setup.js')

const workflow = '.github/workflows/label-community-prs.yml'

t.test('enabled by default', async t => {
  const s = await setup(t)
  await s.apply()
  t.ok(await s.exists(workflow))
})

t.test('turning it off removes the generated workflow', async t => {
  const s = await setup(t)
  await s.apply()
  t.ok(await s.exists(workflow))

  const pkg = await s.readJson('package.json')
  pkg.templateOSS.communityLabeling = false
  pkg.templateOSS.version = '0.0.0'
  await s.writeJson('package.json', pkg)
  await s.apply()
  t.notOk(await s.exists(workflow))

  pkg.templateOSS.communityLabeling = true
  pkg.templateOSS.version = '0.0.0'
  await s.writeJson('package.json', pkg)
  await s.apply()
  t.ok(await s.exists(workflow), 'turning it back on adds it again')
})

t.test('turning it off keeps a hand-written workflow with the same name', async t => {
  const s = await setup(t)
  await s.apply()
  await s.writeFile(workflow, 'name: Custom\n')

  const pkg = await s.readJson('package.json')
  pkg.templateOSS.communityLabeling = false
  pkg.templateOSS.version = '0.0.0'
  await s.writeJson('package.json', pkg)
  await s.apply()
  t.equal(await s.readFile(workflow), 'name: Custom\n')
})
