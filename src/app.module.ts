import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Buildings } from './buildings/building.entity.js';
import { BuildingModule } from './buildings/building.module.js';
import { RouteModule } from './route/route.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '410422',        // ← 改成你自己的
      database: 'campus_nav',
      entities: [Buildings],
      synchronize: true,
    }),
    BuildingModule,
    RouteModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
