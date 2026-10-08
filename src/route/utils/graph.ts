import { loadRoad,getCenter } from "../utils/roadData.js";
import type { Node,Graph } from "../utils/Type.js";

function getPointKey(lon:number,lat:number,decimal:number){
    const factor=10**decimal
    const lonRound=Math.round(lon*factor)/factor
    const latRound=Math.round(lat*factor)/factor
    return `${lonRound},${latRound}`
}

export async function buildGraph():Promise<Graph>{
    const roads=await loadRoad()
    const center=getCenter(roads)
    const nodes=new Map<string,Node>()
    for(const road of roads){
        for(const point of road.vertices){
            const key=getPointKey(point[0],point[1],6)
            if(!nodes.has(key)){
                nodes.set(key,{
                    lon:point[0],
                    lat:point[1],
                    x:(point[0]-center.lon)*111320*Math.cos(Math.PI/180*Number(center.lat)),
                    z:(point[1]-center.lat)*111320,
                })
            }
        }
    }
    const adjacency=new Map<string,Array<{to:string,dist:number}>>()
    for(const road of roads){
        for(let i=0;i<road.vertices.length-1;i++){
            const keyA=getPointKey(road.vertices[i][0],road.vertices[i][1],6)
            const keyB=getPointKey(road.vertices[i+1][0],road.vertices[i+1][1],6)
            if(keyA===keyB)continue
            const nodeA=nodes.get(keyA)!
            const nodeB=nodes.get(keyB)!
            const dist = Math.hypot(nodeA.x - nodeB.x, nodeA.z - nodeB.z)
            if(!adjacency.has(keyA)){
                adjacency.set(keyA,[])
                
            }adjacency.get(keyA)!.push({to:keyB,dist})
            if(!adjacency.has(keyB)){
                adjacency.set(keyB,[])
                
            }adjacency.get(keyB)!.push({to:keyA,dist})
        }
    }
    return {
        nodes,
        adjacency,
        center,
    }
}
