import { Module } from '@nestjs/common';
import { llmModule } from './llm/llm.module.js';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Buildings } from './buildings/building.entity.js';
import { BuildingModule } from './buildings/building.module.js';
import { RouteModule } from './route/route.module.js';
import { ConfigModule,ConfigService } from '@nestjs/config';
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    TypeOrmModule.forRootAsync({
      useFactory:(configService:ConfigService)=>({
        type: 'mysql',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [Buildings],
        synchronize: false,
      }),
      inject: [ConfigService],
    }),
    BuildingModule,
    RouteModule,
    llmModule,
    ConfigModule.forRoot({
      isGlobal: true,
    })
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
