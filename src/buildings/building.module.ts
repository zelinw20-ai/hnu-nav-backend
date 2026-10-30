import { TypeOrmModule } from "@nestjs/typeorm";
import { Buildings } from "./building.entity.js";
import { Module } from "@nestjs/common";
import { BuildingController} from "./building.controller.js";
import { BuildingService} from "./building.service.js";

@Module({
    imports:[TypeOrmModule.forFeature([Buildings])],
    controllers:[BuildingController],
    providers:[BuildingService],
    exports:[BuildingService],
})

export class BuildingModule{}
