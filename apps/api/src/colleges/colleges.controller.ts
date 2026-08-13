import { Controller, Get } from '@nestjs/common';
import { CollegesService } from './colleges.service';

@Controller('colleges')
export class CollegesController {
  constructor(private readonly colleges: CollegesService) {}

  @Get()
  async list() {
    return { data: await this.colleges.listActive() };
  }
}
