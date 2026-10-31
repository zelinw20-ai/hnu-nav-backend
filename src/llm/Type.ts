export type Tool={
    type:string,
    function:ToolFunction
}

export type ToolFunction={
    name:string,
    description:string,
    parameters:{
        type:string,
        properties:Record<string,JsonSchemaProperty>,
        required:string[]
    }
}

export type ToolParameter={
    type:string,
    properties:Record<string,JsonSchemaProperty>,
    
}

export type JsonSchemaProperty={
    type:string,
    items?:{
        type:string,
        description:string,
        minItems:number,
        maxItems:number,
    },
    description:string
}
export type Exectors=Record<string,(args:any)=>Promise<any>>
export type RouteArgs={
    start:string,
    end:string,
    via?:Array<string>
}
export type SearchByNameArgs={
    name:string,
}
export type SearchByOsmIdArgs={
    osmId:string,
}
export type llmReturn={
    reply:string//回复内容
    structured:{
        type:'none'|'building'|'route',
        building?:{
            osmId:string,
            name?:string,
            lon?:number,
            lat?:number,
        }
        route?:{
            from:{
                osmId:string,
                name:string,
                lon:number,
                lat:number,
            },
            via?:Array<{
                osmId:string,
                name:string,
                lon:number,
                lat:number,
            }>
            to:{
                osmId:string,
                name:string,
                lon:number,
                lat:number,
            }
            path:[number,number][]
        }
    }
}