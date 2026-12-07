import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { SocketGateway } from '../socket/socket.gateway';
import { CreateEventDto } from './dto/create-event.dto';

@Injectable()
export class EventsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly socketGateway: SocketGateway,
  ) {}

  async findByInvitation(invitationId: string) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('wedding_events')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('sort_order', { ascending: true });

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async create(dto: CreateEventDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('wedding_events')
      .insert([dto])
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    this.socketGateway.emitEventUpdated(data);
    return data;
  }

  async update(id: string, dto: Partial<CreateEventDto>) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('wedding_events')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    this.socketGateway.emitEventUpdated(data);
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabase
      .getAdminClient()
      .from('wedding_events')
      .delete()
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    this.socketGateway.emitEventUpdated({ id, deleted: true });
    return { deleted: true, id };
  }
}
