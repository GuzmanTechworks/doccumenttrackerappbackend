import { Module } from '@nestjs/common';
import { DocumentsController } from './document.controller';
import { DocumentsService } from './document.service';
import { PrismaModule } from 'prisma/prisma.module'; // import PrismaModule

@Module({
    imports: [PrismaModule],
  controllers: [DocumentsController],
  providers: [DocumentsService]
})
export class DocumentModule {}
