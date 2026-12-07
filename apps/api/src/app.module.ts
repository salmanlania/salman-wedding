import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './supabase/supabase.module';
import { SocketModule } from './socket/socket.module';
import { SettingsModule } from './settings/settings.module';
import { InvitationsModule } from './invitations/invitations.module';
import { EventsModule } from './events/events.module';
import { RsvpsModule } from './rsvps/rsvps.module';
import { MediaModule } from './media/media.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SupabaseModule,
    SocketModule,
    SettingsModule,
    InvitationsModule,
    EventsModule,
    RsvpsModule,
    MediaModule,
  ],
})
export class AppModule {}
