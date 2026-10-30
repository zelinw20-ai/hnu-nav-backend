// 一次性迁移：给 buildings 表加 lon/lat 中心坐标，并从 campus.geojson 导入
// 用法：node scripts/import-building-coordinates.mjs
import { readFileSync } from 'node:fs'
import mysql from 'mysql2/promise'

const GEOJSON = 'C:/Users/wwww/hainu-campus-nav/HNU-nav/public/data/campus.geojson'
const DB = { host: 'localhost', port: 3306, user: 'root', password: '410422', database: 'campus_nav' }

// 1. 读 campus.geojson，算每个楼的中心坐标（顶点平均，匹配前端 getBuildingCenterLonLat）
const geojson = JSON.parse(readFileSync(GEOJSON, 'utf8'))
const buildings = geojson.features.map((f) => {
  const osmId = f.properties['@id'].replace(/^way\//, '')
  const ring = f.geometry.coordinates[0]
  // 去掉闭合点（首尾相同），与前端 ring.pop 一致
  const closed = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
  const vertices = closed ? ring.slice(0, -1) : ring
  let sumLon = 0, sumLat = 0
  for (const [lon, lat] of vertices) { sumLon += lon; sumLat += lat }
  return { osmId, name: f.properties.name, lon: sumLon / vertices.length, lat: sumLat / vertices.length }
})
console.log(`campus.geojson 共 ${buildings.length} 栋楼`)

const conn = await mysql.createConnection(DB)

// 2. 看现状：DB 里 buildings 行数、校内楼样例
const [rows] = await conn.query('SELECT COUNT(*) AS n FROM buildings')
console.log(`buildings 表共 ${rows[0].n} 行`)

const [campus] = await conn.query("SELECT osmId, name FROM buildings WHERE name <> '' LIMIT 5")
console.log('DB 校内楼样例:', campus)

// 3. 幂等加列
const [cols] = await conn.query('SHOW COLUMNS FROM buildings')
const existing = new Set(cols.map((c) => c.Field))
if (!existing.has('lon')) {
  await conn.query('ALTER TABLE buildings ADD COLUMN lon DOUBLE NULL')
  console.log('已加列 lon')
}
if (!existing.has('lat')) {
  await conn.query('ALTER TABLE buildings ADD COLUMN lat DOUBLE NULL')
  console.log('已加列 lat')
}

// 4. 按 osmId 更新
let matched = 0
const missing = []
for (const b of buildings) {
  const [r] = await conn.query('UPDATE buildings SET lon=?, lat=? WHERE osmId=?', [b.lon, b.lat, b.osmId])
  if (r.affectedRows > 0) matched++
  else missing.push(`${b.osmId} ${b.name}`)
}
console.log(`匹配更新 ${matched} / ${buildings.length}`)
if (missing.length) console.log('未匹配:', missing)

// 5. 验证：抽查几栋
const [check] = await conn.query("SELECT osmId, name, lon, lat FROM buildings WHERE name <> '' LIMIT 5")
console.log('验证样例:', check)

await conn.end()
