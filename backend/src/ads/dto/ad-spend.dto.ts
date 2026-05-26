import {
  IsDateString,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateAdSpendDto {
  @IsString()
  channel!: string;

  @IsOptional()
  @IsString()
  campaign?: string;

  @IsNumber()
  @Min(0)
  spend!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  clicks?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  impressions?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  conversions?: number;

  @IsDateString()
  date!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateAdSpendDto {
  @IsOptional() @IsString() channel?: string;
  @IsOptional() @IsString() campaign?: string;
  @IsOptional() @IsNumber() @Min(0) spend?: number;
  @IsOptional() @IsInt() @Min(0) clicks?: number;
  @IsOptional() @IsInt() @Min(0) impressions?: number;
  @IsOptional() @IsInt() @Min(0) conversions?: number;
  @IsOptional() @IsDateString() date?: string;
  @IsOptional() @IsString() notes?: string;
}
