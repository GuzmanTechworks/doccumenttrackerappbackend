import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

//   output   = "../generated/prisma"
@Module({
  providers: [PrismaService],
    exports: [PrismaService], // 👈 REQUIRED

})
export class PrismaModule {}
