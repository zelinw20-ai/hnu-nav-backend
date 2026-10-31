import type { Road } from "./Type.js";
import * as fs from 'fs'
import path from 'path'
    export async function loadRoad(){
        const data=await fs.promises.readFile(path.join(process.cwd(), 'public', 'data', 'road.geojson'))
        const geojson=JSON.parse(data.toString())
        const roads:Road[]=[]
        for(const f of geojson.features){
            const ring=f.geometry.coordinates
            const clean=ring.filter((p:number[])=>Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))
            const result = clean.filter((p: number[], i: number) =>
              i === 0 || p[0] !== clean[i-1][0] || p[1] !== clean[i-1][1])
          if (result.length >= 2) {                       // 线至少 2 个点;
              roads.push({ vertices: result})
          }
        }
        return roads    
    }

     export function getCenter(roads:Road[]){
    let lonMin=Number.MAX_VALUE
    let lonMax=-Infinity
    let latMin=Number.MAX_VALUE
    let latMax=-Infinity
    for(const b of roads){
        for(const p of b.vertices){
            lonMin=Math.min(lonMin,p[0])
            lonMax=Math.max(lonMax,p[0])
            latMin=Math.min(latMin,p[1])
            latMax=Math.max(latMax,p[1])
        }
        
    }
    const center={lon:(lonMin+lonMax)/2,lat:(latMin+latMax)/2}
    return center
 }