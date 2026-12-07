import { IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateInvitationDto {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  groom_name: string;

  @IsString()
  @IsNotEmpty()
  bride_name: string;

  @IsOptional()
  @IsString()
  monogram?: string;

  @IsString()
  @IsNotEmpty()
  wedding_date: string;

  @IsOptional()
  @IsObject()
  parents_info?: Record<string, any>;

  @IsOptional()
  @IsString()
  formal_heading?: string;

  @IsOptional()
  @IsString()
  formal_subheading?: string;

  @IsOptional()
  @IsString()
  urdu_blessing?: string;

  @IsOptional()
  @IsString()
  closing_urdu_dua?: string;

  @IsOptional()
  @IsBoolean()
  show_urdu?: boolean;

  @IsOptional()
  @IsObject()
  theme_config?: Record<string, any>;

  @IsOptional()
  @IsObject()
  layout_config?: Record<string, any>;

  @IsOptional()
  @IsString()
  hero_image_url?: string;

  @IsOptional()
  @IsString()
  closing_image_url?: string;

  @IsOptional()
  @IsObject()
  bank_details?: Record<string, any>;

  @IsOptional()
  @IsString()
  whatsapp_number?: string;

  @IsOptional()
  @IsString()
  music_url?: string;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;
}
