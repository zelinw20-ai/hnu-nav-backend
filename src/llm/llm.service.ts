import { HttpException,HttpStatus,Injectable } from "@nestjs/common";
import {ConfigService} from "@nestjs/config";
import { tools } from "./tools.js";
import type { llmReturn,ToolItem } from "../llm/Type.ts";
import  { Response } from "express";
const SYSTEM_PROMPT = '你是海大校园导航助手。只通过工具查数据，绝不编造楼名或 osmId，所有名字→id 都要先调 search_poi。如若用户发送消息并不涉及导航，直接回复。否则，先调用 search_poi，再调用 get_route。'
export type ChatMessage={
    id:string
    role:'user'|'assistant'|'system'
    content:string
    tool_calls?:any[]
}|{
    role:string
    tool_call_id:string
    content: string
}
@Injectable()
export class llmService{
    constructor(private readonly configService:ConfigService,
        private readonly tools:tools
    ){
        
    }
    async chat(messages:ChatMessage[],maxTryCount:number=8):Promise<llmReturn>{
        const collected=new Map<string,any>()
        while(maxTryCount>0){
            maxTryCount--
            try{
                const res=await this.callLLM(messages)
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

    async chatStream(messages:ChatMessage[],res:Response,maxTryCount=5):Promise<llmReturn>{
        let isDone=false
        res.setHeader('Content-Type', 'text/event-stream')
        res.setHeader('Cache-Control', 'no-cache')
        res.setHeader('Connection', 'keep-alive')   
        res.flushHeaders()
        const collected=new Map<string,any>()
        const deltaCallBack=(delta:any)=>{
            const result=JSON.stringify({type:'delta', content: delta.content})
                res.write(`data: ${result}\n\n`)
            }
        const toolCallBack=async (toolMap:Record<string,ToolItem>)=>{
            const result=[]
            const tool_calls=[]
            for(const item of Object.values(toolMap)){
                const arg=JSON.parse(item.args)
                const Res=await this.tools.excutors[item.name as string](arg)
                tool_calls.push({
                    id:item.id,
                    type:'function',
                    function:{
                        name:item.name,
                        arguments:JSON.stringify(arg)
                    }
                })
                if(item.name==='get_building_info'||item.name==='get_route'){
                    collected.set(item.name,Res)
                }
                result.push({
                    role:'tool',
                    tool_call_id:item.id,
                    content:JSON.stringify(Res)
                })
            }
            messages.push({
                id:Date.now().toString(),
                role:'assistant',
                content:'',
                tool_calls: tool_calls
            },...result)
        }
        while(maxTryCount>0){
            maxTryCount--
            try{
                const result=await this.callLLMstream(messages,deltaCallBack,toolCallBack)
                console.log(result,maxTryCount,messages)
                if(result==='done'){
                    if(collected.has('get_building_info')){
                        res.write(`data: ${JSON.stringify({type:'building',building:collected.get('get_building_info')})}\n\n`)
                    }else if(collected.has('get_route')){
                        res.write(`data: ${JSON.stringify({type:'route',route:collected.get('get_route')})}\n\n`)
                    }else{
                        res.write(`data: ${JSON.stringify({type:'none'})}\n\n`)
                    }
                    break;
                }
            }catch(err:any){
                messages.push({
                    id:Date.now().toString(),
                    role:'assistant',
                    content:`工具调用失败：${err.message}`
                })
                res.write(`data: ${JSON.stringify({type:'error',error:err.message})}\n\n`)
                continue
            }
        }
        res.end('data: [DONE]\n\n')
        return {reply:'抱歉，我无法回答您的问题',structured:{type:'none'}}
    }
    async callLLMstream(messages:ChatMessage[],onDelta: Function=()=>0, onToolCall:Function=()=>0){
        const toolMap:Record<string,ToolItem>={}
         const result =await fetch(`${this.configService.get('LLM_BASE_URL')}/chat/completions`, {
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
                ,stream:true
            }),
        })

        if(!result.ok){
            throw new HttpException('LLM API error',HttpStatus.BAD_REQUEST)
        }
        const reader=result.body?.getReader()
        const decoder=new TextDecoder()
        let buffer=''
        let content=''
        while(true){
            if(!reader){
                break;
            }
            const {done ,value}=await reader?.read()
            if(done){
                
                break;
            }
            buffer+=decoder.decode(value,{stream:true})
            let sep 
            while((sep=buffer.indexOf('\n\n'))!==-1){
                const frame=buffer.slice(0,sep).trim()
                buffer=buffer.slice(sep+2)
                if(!frame.startsWith('data:')){
                    continue
                }
                const payload=frame.slice(5).trim()
                if(payload==='[DONE]')continue
                const obj=JSON.parse(payload)
                const delta=obj.choices[0].delta
                if(delta?.content){
                    content+=delta.content
                    onDelta(delta)
                }
                if(delta?.tool_calls){
                    for(const tc of delta.tool_calls){
                        const idx=tc.index as number
                        if(!toolMap[idx]){
                            toolMap[idx]={
                                id:'',
                                name:'',
                                args:''
                            }
                        }
                        const item=toolMap[idx]
                        if(tc.id)item.id=tc.id
                        if(tc.function?.name)item.name=tc.function.name
                        if(tc.function?.arguments)item.args+=tc.function.arguments;
                    }
                }

                if(obj.choices[0]?.finish_reason==='tool_calls'){
                   await onToolCall(toolMap)
                   return 'tool_calls'
                }
            }
        }
        return 'done'
    }
}