import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { RsvpsService } from './rsvps.service';
import { CreateRsvpDto } from './dto/create-rsvp.dto';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@Controller('rsvps')
export class RsvpsController {
  constructor(private readonly rsvpsService: RsvpsService) {}

  @Get()
  @UseGuards(SupabaseAuthGuard)
  findAll(@Query('invitationId') invitationId?: string) {
    return this.rsvpsService.findAll(invitationId);
  }

  @Post()
  create(@Body() dto: CreateRsvpDto) {
    return this.rsvpsService.create(dto);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string) {
    return this.rsvpsService.remove(id);
  }
}
