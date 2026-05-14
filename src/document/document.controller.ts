import { Controller, Get, Param, UseGuards } from '@nestjs/common';
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocumentsService } from './document.service';

@Controller('documents')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

//   @UseGuards(JwtAuthGuard)
  @Get(':code')
  async getDocument(@Param('code') code: string) {
    return this.documentsService.findByCode(code);
  }
}
