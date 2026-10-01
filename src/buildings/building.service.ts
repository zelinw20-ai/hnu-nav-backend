import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Buildings } from "./building.entity.js";
import { Repository } from "typeorm";

@Injectable()
export class BuildingService{
    
    constructor(
        @InjectRepository(Buildings)
        private readonly repo:Repository<Buildings>)
        {}
    
        findAll(){
            return this.repo.find()
        }

        async findOne(osmId:string){
            const building= await this.repo.findOneBy({osmId})
            if(!building){
                throw new NotFoundException(`找不到建筑${osmId}`)
            }
            return building
        }
}