import { Controller, Get,Post,Body } from "@nestjs/common";
import { llmService } from "./llm.service.js";
import type {ChatMessage} from "./llm.service.js";
import { HttpException,HttpStatus } from "@nestjs/common";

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
}