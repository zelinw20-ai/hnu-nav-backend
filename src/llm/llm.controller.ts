import { Controller, Get,Post,Body, Res } from "@nestjs/common";
import { llmService } from "./llm.service.js";
import type {ChatMessage} from "./llm.service.js";
import { HttpException,HttpStatus } from "@nestjs/common";
import type { Response } from "express";

@Controller('llm')
export class llmController{
    constructor(private readonly llmService:llmService){
        
    }

    @Post('chat')
    async chat(@Body() messages:ChatMessage[]){
        if(messages.length===0){
            throw new HttpException('No messages',HttpStatus.BAD_REQUEST)
        }
        const res=await this.llmService.chat(messages)
        return {
                response:res
        }
    }
    @Post('chatstream')
    async chatStream(@Body()messages:ChatMessage[],@Res() res:Response){
        if(messages.length===0){
            throw new HttpException('No messages',HttpStatus.BAD_REQUEST)
        }
        await this.llmService.chatStream(messages,res)
    }
}