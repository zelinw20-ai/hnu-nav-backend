import { Module } from "@nestjs/common";
import { llmService } from "./llm.service.js";
import { llmController } from "./llm.controller.js";
import { BuildingModule } from "../buildings/building.module.js";
import { RouteModule } from "../route/route.module.js";
import { tools } from "./tools.js";
@Module({
    imports:[
        BuildingModule,
        RouteModule,
        //
    ],
    controllers:[llmController],
    providers:[llmService,tools],
})
export class llmModule{}
