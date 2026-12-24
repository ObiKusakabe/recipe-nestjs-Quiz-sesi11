import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Recipe } from './schemas/recipe.schema';

@Injectable()
export class RecipesRepository {
  constructor(
    @InjectModel(Recipe.name)
    private readonly recipeModel: Model<Recipe>,
  ) {}

  create(data: Partial<Recipe>) {
    return this.recipeModel.create(data);
  }

  findAll() {
    return this.recipeModel.find({}).exec();
  }
}
