import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { SocketGateway } from '../socket/socket.gateway';
import { CreateRsvpDto } from './dto/create-rsvp.dto';

@Injectable()
export class RsvpsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly socketGateway: SocketGateway,
  ) {}

  async findAll(invitationId?: string) {
    let query = this.supabase
      .getAdminClient()
      .from('rsvps')
      .select('*, invitations(slug, groom_name, bride_name)')
      .order('created_at', { ascending: false });

    if (invitationId) {
      query = query.eq('invitation_id', invitationId);
    }

    const { data, error } = await query;
    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async create(dto: CreateRsvpDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('rsvps')
      .insert([dto])
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    this.socketGateway.emitRsvpCreated(data);
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabase
      .getAdminClient()
      .from('rsvps')
      .delete()
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { deleted: true, id };
  }
}
