import { ConflictException, Injectable } from '@nestjs/common';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { RecipesRepository } from './recipes.repository';

interface MongoDuplicateKeyError {
  code?: number;
}

@Injectable()
export class RecipesService {
  constructor(private readonly recipesRepository: RecipesRepository) {}

  async create(dto: CreateRecipeDto) {
    try {
      return await this.recipesRepository.create(dto);
    } catch (error) {
      const mongoError = error as MongoDuplicateKeyError;
      if (mongoError?.code === 11000) {
        throw new ConflictException(
          `Recipe with code ${dto.code} already exists`,
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.recipesRepository.findAll();
  }
}
