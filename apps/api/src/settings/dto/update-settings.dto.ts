import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsBoolean()
  is_coming_soon?: boolean;

  @IsOptional()
  @IsString()
  coming_soon_title?: string;

  @IsOptional()
  @IsString()
  coming_soon_message?: string;

  @IsOptional()
  @IsString()
  coming_soon_date?: string;

  @IsOptional()
  @IsString()
  default_invitation_slug?: string;
}
