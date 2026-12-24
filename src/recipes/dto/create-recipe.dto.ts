import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';

export class CreateRecipeDto {
  @IsString()
  @MinLength(3)
  name!: string;

  @IsString()
  @Matches(/^RCP-\d{3}$/, {
    message: 'code must follow the format RCP-001',
  })
  code!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  duration!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  servings!: number;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsOptional()
  @IsString()
  instructions?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
