import { IsArray, IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateRsvpDto {
  @IsString()
  @IsNotEmpty()
  invitation_id: string;

  @IsString()
  @IsNotEmpty()
  guest_name: string;

  @IsBoolean()
  attending: boolean;

  @IsOptional()
  @IsArray()
  events_attending?: string[];

  @IsInt()
  @Min(1)
  guest_count: number;

  @IsOptional()
  @IsString()
  message?: string;
}
