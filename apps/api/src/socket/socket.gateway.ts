import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    // Client connected
    client.emit('connected', { id: client.id, timestamp: new Date().toISOString() });
  }

  handleDisconnect(_client: Socket) {
    // Client disconnected
  }

  @SubscribeMessage('join:invitation')
  handleJoinInvitation(@MessageBody() slug: string, @ConnectedSocket() client: Socket) {
    if (slug) {
      client.join(`invitation:${slug}`);
    }
  }

  emitRsvpCreated(rsvp: any) {
    this.server.emit('rsvp:created', rsvp);
  }

  emitSettingsUpdated(settings: any) {
    this.server.emit('settings:updated', settings);
  }

  emitInvitationUpdated(invitation: any) {
    this.server.emit('invitation:updated', invitation);
    if (invitation?.slug) {
      this.server.to(`invitation:${invitation.slug}`).emit('invitation:updated', invitation);
    }
  }

  emitEventUpdated(event: any) {
    this.server.emit('event:updated', event);
  }
}
