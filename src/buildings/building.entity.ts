
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('buildings')
export class Buildings{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique:true})
    osmId:string

    @Column()
    name:string

    @Column({nullable:true,type:'text'})
    description:string
}
