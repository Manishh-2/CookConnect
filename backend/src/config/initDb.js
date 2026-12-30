import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createPasswordResetTokensTable } from "../models/passwordResetModel.js";
import { createRecipesTable, seedRecipes } from "../models/recipeModel.js";
import { createReviewsTable } from "../models/reviewModel.js";
import { createExperiencesTable } from "../models/experienceModel.js";
import {
  createCategoriesTable,
  seedCategories,
} from "../models/categoryModel.js";
import {
  createCommunityTables,
  seedCommunityPosts,
} from "../models/communityModel.js";
import { createChatTable } from "../models/chatModel.js";
import { createModerationTable } from "../models/moderationModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPasswordResetTokensTable();
  await createCategoriesTable();
  await seedCategories();
  await createRecipesTable();
  await seedRecipes();
  await createReviewsTable();
  await createExperiencesTable();
  await createCommunityTables();
  await seedCommunityPosts();
  await createChatTable();
  await createModerationTable();
  await seedAdmin();
}
