import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Buildings } from "./building.entity.js";
import { Like, Repository } from "typeorm";

@Injectable()
export class BuildingService{
    
    constructor(
        @InjectRepository(Buildings)
        private readonly repo:Repository<Buildings>)
        {}
    
        //
        findAll(){
            return this.repo.find()
        }

        async search(q:string){
            return this.repo.find({
                select:{
                    osmId:true,
                    name:true,
                    description:true
                },
                where:{
                    name:Like(`%${q}%`)
                },
                take:10
            })
        }

        async findOne(osmId:string){
            const building= await this.repo.findOneBy({osmId})
            if(!building){
                throw new NotFoundException(`找不到建筑${osmId}`)
            }
            return building
        }
}