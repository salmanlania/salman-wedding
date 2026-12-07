import { IsArray, IsInt, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  invitation_id: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  urdu_title?: string;

  @IsString()
  @IsNotEmpty()
  event_date: string;

  @IsOptional()
  @IsObject()
  time_details?: Record<string, any>;

  @IsString()
  @IsNotEmpty()
  venue_name: string;

  @IsString()
  @IsNotEmpty()
  venue_address: string;

  @IsOptional()
  @IsString()
  maps_url?: string;

  @IsOptional()
  @IsString()
  venue_image_url?: string;

  @IsOptional()
  @IsArray()
  dress_code_colors?: string[];

  @IsOptional()
  @IsString()
  attire_him?: string;

  @IsOptional()
  @IsString()
  attire_her?: string;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}
