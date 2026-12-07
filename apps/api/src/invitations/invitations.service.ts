import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { SocketGateway } from '../socket/socket.gateway';
import { CreateInvitationDto } from './dto/create-invitation.dto';

@Injectable()
export class InvitationsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly socketGateway: SocketGateway,
  ) {}

  async findAll() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('invitations')
      .select('*, wedding_events(*)')
      .order('created_at', { ascending: false });

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async findBySlug(slug: string) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('invitations')
      .select('*, wedding_events(*)')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Invitation with slug "${slug}" not found`);
    }

    if (Array.isArray(data.wedding_events)) {
      data.wedding_events.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    }

    return data;
  }

  async create(dto: CreateInvitationDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('invitations')
      .insert([{ ...dto, updated_at: new Date().toISOString() }])
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    this.socketGateway.emitInvitationUpdated(data);
    return data;
  }

  async update(id: string, dto: Partial<CreateInvitationDto>) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('invitations')
      .update({ ...dto, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, wedding_events(*)')
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    if (!data) throw new NotFoundException(`Invitation "${id}" not found`);

    this.socketGateway.emitInvitationUpdated(data);
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabase
      .getAdminClient()
      .from('invitations')
      .delete()
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { deleted: true, id };
  }
}
