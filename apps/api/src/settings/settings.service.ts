import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { SocketGateway } from '../socket/socket.gateway';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly socketGateway: SocketGateway,
  ) {}

  async getSettings() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('site_settings')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new InternalServerErrorException(error.message);
    }

    return (
      data || {
        is_coming_soon: false,
        coming_soon_title: 'Something Timeless Is Being Crafted',
        coming_soon_message:
          'Our digital wedding invitation is currently being prepared with love and care. Please check back soon.',
        coming_soon_date: null,
        default_invitation_slug: 'salman-ayesha',
      }
    );
  }

  async updateSettings(dto: UpdateSettingsDto) {
    const existing = await this.getSettings();
    let result;

    if (existing?.id) {
      const { data, error } = await this.supabase
        .getAdminClient()
        .from('site_settings')
        .update({ ...dto, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw new InternalServerErrorException(error.message);
      result = data;
    } else {
      const { data, error } = await this.supabase
        .getAdminClient()
        .from('site_settings')
        .insert([{ ...dto, updated_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) throw new InternalServerErrorException(error.message);
      result = data;
    }

    this.socketGateway.emitSettingsUpdated(result);
    return result;
  }
}
