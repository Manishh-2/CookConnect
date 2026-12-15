import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createPasswordResetTokensTable } from "../models/passwordResetModel.js";
import { createRecipesTable, seedRecipes } from "../models/recipeModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPasswordResetTokensTable();
  await createRecipesTable();
  await seedRecipes();
  await seedAdmin();
}