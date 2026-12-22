import { Controller, Get, Query } from '@nestjs/common';
import { CollegesService } from './colleges.service';

@Controller('colleges')
export class CollegesController {
  constructor(private readonly colleges: CollegesService) {}

  @Get()
  async list(@Query('search') search?: string) {
    return { data: await this.colleges.listActive(search) };
  }
}
