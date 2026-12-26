// 校验投稿并生成 index.json。用法：node build.mjs [--check]
import fs from 'node:fs'
import { createHash } from 'node:crypto'

const ID = /^[a-z0-9][a-z0-9-]{0,49}$/
function check(ok, message) {
  if (!ok) {
    console.error('✗ ' + message)
    process.exit(1)
  }
}
function walk(dir, base = '') {
  return fs.readdirSync(dir + '/' + base, { withFileTypes: true }).flatMap((e) => {
    const p = base ? base + '/' + e.name : e.name
    check(!e.name.startsWith('.') && !e.isSymbolicLink(), `${dir}/${p}：不接受隐藏文件和链接`)
    return e.isDirectory() ? walk(dir, p) : [p]
  })
}
const meta = JSON.parse(fs.readFileSync('meta.json'))
// 商店展示用的标题、简介和图标；图标直接嵌进目录，面板不向外请求图片
function look(id) {
  const file = `icons/${id}.svg`
  const { title, summary, category, featured, en } = meta[id] || {}
  if (!fs.existsSync(file)) return { title, summary, category, featured, en }
  const data = fs.readFileSync(file)
  check(data.length <= 20 * 1024, `${file}：图标超过 20 KB`)
  return { title, summary, category, featured, en, icon: 'data:image/svg+xml;base64,' + data.toString('base64') }
}
const skills = fs.readdirSync('skills').sort().map((id) => {
  check(ID.test(id), `${id}：目录名须为小写字母、数字和短横线`)
  const files = walk('skills/' + id).sort()
  check(files.includes('SKILL.md'), `${id}：缺少 SKILL.md`)
  check(files.length <= 50, `${id}：文件超过 50 个`)
  let total = 0
  const listed = files.map((path) => {
    const data = fs.readFileSync(`skills/${id}/${path}`)
    total += data.length
    return { path, sha256: createHash('sha256').update(data).digest('hex') }
  })
  check(total <= 2 * 1024 * 1024, `${id}：超过 2 MB`)
  const head = fs.readFileSync(`skills/${id}/SKILL.md`, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1]
  const name = head?.match(/^name:\s*(.+)$/m)?.[1]
  const description = head?.match(/^description:\s*(.+)$/m)?.[1]
  check(name === id && description, `${id}：SKILL.md 开头须有 name（与目录同名）和 description`)
  return { id, name, description, ...look(id), files: listed }
})
const connectors = JSON.parse(fs.readFileSync('connectors.json'))
for (const c of connectors)
  check(ID.test(c.id) && /^https:\/\/[^?#@]+$/.test(c.url), `连接器 ${c.id}：须为不含密钥和查询参数的 HTTPS 地址`)
const out = JSON.stringify({ version: 1, skills, connectors: connectors.map((c) => ({ ...c, ...look(c.id) })) }, null, 2) + '\n'
if (process.argv.includes('--check'))
  check(fs.existsSync('index.json') && fs.readFileSync('index.json', 'utf8') === out, 'index.json 过期，请运行 node build.mjs')
else fs.writeFileSync('index.json', out)
console.log(`✓ ${skills.length} 个技能，${connectors.length} 个连接器`)
