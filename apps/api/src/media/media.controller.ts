import { Controller, Get, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ImageKit from 'imagekit';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@Controller('media')
export class MediaController {
  private imagekit: ImageKit;

  constructor(private readonly configService: ConfigService) {
    this.imagekit = new ImageKit({
      publicKey: this.configService.get<string>('IMAGEKIT_PUBLIC_KEY') || 'public_placeholder',
      privateKey: this.configService.get<string>('IMAGEKIT_PRIVATE_KEY') || 'private_placeholder',
      urlEndpoint: this.configService.get<string>('IMAGEKIT_URL_ENDPOINT') || 'https://ik.imagekit.io/placeholder',
    });
  }

  @Get('imagekit-auth')
  @UseGuards(SupabaseAuthGuard)
  getImageKitAuth() {
    return {
      ...this.imagekit.getAuthenticationParameters(),
      publicKey: this.configService.get<string>('IMAGEKIT_PUBLIC_KEY'),
      urlEndpoint: this.configService.get<string>('IMAGEKIT_URL_ENDPOINT'),
    };
  }
}
