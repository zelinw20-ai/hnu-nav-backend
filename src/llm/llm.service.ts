import { HttpException,HttpStatus,Injectable } from "@nestjs/common";
import {ConfigService} from "@nestjs/config";
import { tools } from "./tools.js";
import type { llmReturn } from "../llm/Type.ts";
const SYSTEM_PROMPT = '你是海大校园导航助手。只通过工具查数据，绝不编造楼名或 osmId，所有名字→id 都要先调 search_poi。如若用户发送消息并不涉及导航，直接回复。否则，先调用 search_poi，再调用 get_route。'
export interface ChatMessage{
    id:string
    role:'user'|'assistant'|'system'
    content:string
    tool_calls?:any[]
}
@Injectable()
export class llmService{
    constructor(private readonly configService:ConfigService,
        private readonly tools:tools
    ){
        
    }
    
    async chat(messages:ChatMessage[],maxTryCount:number=8):Promise<llmReturn>{
        console.log(messages)
        const collected=new Map<string,any>()
        while(maxTryCount>0){
            maxTryCount--
            try{
                const res=await this.callLLM(messages)
                console.log(res.tool_calls,maxTryCount)
                if(!res.tool_calls){
                    if(collected.size===0){
                        return {reply:res.content,structured:{type:'none'}}
                    }else if(collected.has('get_building_info')){
                        return {reply:res.content,structured:{type:'building',building:collected.get('get_building_info')}}
                    }else if(collected.has('get_route')){
                        return {reply:res.content,structured:{type:'route',route:collected.get('get_route')}}
                    }else{
                        return {reply:res.content,structured:{type:'none'}}
                    }
                }
                const result=Promise.all(res.tool_calls.map(async (item:any)=>{
                    const arg=JSON.parse(item.function.arguments)
                    const routeRes=await this.tools.excutors[item.function.name as string](arg)
                    if(item.function.name as string==='get_building_info'||item.function.name as string==='get_route'){
                        collected.set(item.function.name as string,routeRes)
                    }
                    return{
                        role:'tool',
                        tool_call_id:item.id,
                        content:JSON.stringify(routeRes)
                    }
                }))
                messages.push({
                    id:Date.now().toString(),
                    role:'assistant',
                    content:res.content,
                    tool_calls: res.tool_calls
                },...await result)    
            }catch(err:any){
                messages.push({
                    id:Date.now().toString(),
                    role:'assistant',
                    content:`工具调用失败：${err.message}`
                })
            }
        }
        return {reply:'抱歉，我无法回答您的问题',structured:{type:'none'}}
    }

    async callLLM(messages:ChatMessage[]){
        const res=await fetch(`${this.configService.get('LLM_BASE_URL')}/chat/completions`, {
            method:'POST',
            headers:{
                'Content-Type':'application/json',
                Authorization:`Bearer ${this.configService.get('LLM_API_KEY')}`
            },
            body:JSON.stringify({
                model:this.configService.get('LLM_MODEL'),
                messages:[{
                    role:'system',
                    content:SYSTEM_PROMPT
                },...messages],
                tools:this.tools.tools,
                tool_choice:'auto',
                temperature:0.3
            }),
        })
        if(!res.ok){
            throw new HttpException('LLM API error',HttpStatus.BAD_REQUEST)
        }
        const data=await res.json()
        return data.choices[0].message
    }
}