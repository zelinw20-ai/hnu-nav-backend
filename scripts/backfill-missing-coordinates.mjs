// 补漏：campus.geojson 只有 79 栋，漏了 15 栋校内楼。从 666.geojson 补齐这 15 栋的中心坐标。
import { readFileSync } from 'node:fs'
import mysql from 'mysql2/promise'

const GEOJSON = 'C:/Users/wwww/hainu-campus-nav/HNU-nav/public/data/666.geojson'
const DB = { host: 'localhost', port: 3306, user: 'root', password: '410422', database: 'campus_nav' }

const geojson = JSON.parse(readFileSync(GEOJSON, 'utf8'))
const conn = await mysql.createConnection(DB)

let done = 0, missed = []
for (const f of geojson.features) {
  const osmId = (f.properties['@id'] || f.id || '').replace(/^way\//, '')
  const ring = f.geometry.coordinates[0]
  const closed = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
  const vertices = closed ? ring.slice(0, -1) : ring
  let sumLon = 0, sumLat = 0
  for (const [lon, lat] of vertices) { sumLon += lon; sumLat += lat }
  const lon = sumLon / vertices.length, lat = sumLat / vertices.length

  // 只补 lon IS NULL 的楼
  const [r] = await conn.query('UPDATE buildings SET lon=?, lat=? WHERE osmId=? AND lon IS NULL', [lon, lat, osmId])
  if (r.affectedRows > 0) done++
}
console.log(`从 666.geojson 补了 ${done} 栋`)

const [left] = await conn.query("SELECT COUNT(*) AS n FROM buildings WHERE name <> '' AND lon IS NULL")
console.log(`补完后仍缺坐标的校内楼: ${left[0].n}`)

const [check] = await conn.query("SELECT osmId, name, lon, lat FROM buildings WHERE name <> '' AND osmId IN ('334243935','216487899','1494881879')")
console.log('抽查:', check)

await conn.end()
