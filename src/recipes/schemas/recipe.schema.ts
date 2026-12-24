import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RecipeDocument = HydratedDocument<Recipe>;

@Schema({ timestamps: true })
export class Recipe {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  code!: string;

  @Prop({ required: true, min: 1 })
  duration!: number;

  @Prop({ required: true, min: 1 })
  servings!: number;

  @Prop({ required: true, trim: true })
  category!: string;

  @Prop({ required: false, trim: true })
  instructions?: string;

  @Prop({ default: true })
  isPublished!: boolean;
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe);
