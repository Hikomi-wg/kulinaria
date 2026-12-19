import type { NewRecipe, Recipe, RecipeUpdate } from "./types.js";
import { parseRecipe, parseRecipes } from "./parse.js";

const API_URL = "http://localhost:3001/api/recipes";

function handleUnauthorized(): void {
  const authSection = document.querySelector<HTMLElement>("#auth-section");
  const appContent = document.querySelector<HTMLElement>("#app-content");
  const userBar = document.querySelector<HTMLElement>("#user-bar");
  const loginForm = document.querySelector<HTMLFormElement>("#login-form");
  const registerForm = document.querySelector<HTMLFormElement>("#register-form");

  if (authSection) authSection.hidden = false;
  if (appContent) appContent.hidden = true;
  if (userBar) userBar.hidden = true;
  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;
}

async function request(url: string, options: RequestInit = {}): Promise<unknown> {
  const response = await fetch(url, {
    ...options,
    credentials: "include"
  });

  if (!response.ok) {
   
    if (response.status === 401) {
      handleUnauthorized();
      throw new Error("Сессия истекла. Войдите снова.");
    }
    throw new Error(`Сервер вернул ошибку: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined;
  }

  const data: unknown = await response.json();
  return data;
}

export async function fetchRecipes(query = "", signal?: AbortSignal): Promise<Recipe[]> {
  const params = new URLSearchParams();

  if (query.trim()) {
    params.set("search", query.trim());
  }

  const queryString = params.toString();
  const suffix = queryString ? `?${queryString}` : "";

  const data = await request(
    `${API_URL}${suffix}`,
    { signal }
  );
  return parseRecipes(data);
}

export type FetchRecipesResult = Awaited<ReturnType<typeof fetchRecipes>>;
export type FetchRecipesArguments = Parameters<typeof fetchRecipes>;

export async function createRecipeOnServer(
  recipe: NewRecipe
): Promise<Recipe> {
  const data = await request(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(recipe)
  });
  return parseRecipe(data);
}

export async function setFavorite(
  id: string,
  favorite: boolean
): Promise<Recipe> {
  const data = await request(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ favorite })
  });
  return parseRecipe(data);
}

export async function deleteRecipeOnServer(id: string): Promise<void> {
  await request(`${API_URL}/${id}`, { method: "DELETE" });
}

export async function updateRecipeOnServer(
  id: Recipe["id"],
  changes: RecipeUpdate
): Promise<Recipe> {
  const data = await request(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes)
  });

  return parseRecipe(data);
}

const validChanges: RecipeUpdate = {
  title: "Новые сырники",
  cookingTime: 25
};