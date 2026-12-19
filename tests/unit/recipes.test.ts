import { describe, it, expect } from "vitest";
import { paginate, filterRecipes } from "../../src/recipes";

const recipes = [
  { id: 1, title: "Сырники", category: "Десерт", favorite: false },
  { id: 2, title: "Борщ", category: "Обед", favorite: true },
  { id: 3, title: "Печенье с шоколадом", category: "Десерт", favorite: false },
  { id: 4, title: "Шоколадный кекс", category: "Десерт", favorite: true }
] as any;

describe("paginate", () => {
  it("возвращает элементы второй страницы", () => {
    const items = ["A", "B", "C", "D", "E"];
    expect(paginate(items, 2, 2)).toEqual(["C", "D"]);
  });

  it("возвращает пустой массив за пределами списка", () => {
    expect(paginate(["A"], 3, 2)).toEqual([]);
  });

  it("возвращает первую страницу", () => {
    expect(paginate([1, 2, 3], 1, 2)).toEqual([1, 2]);
  });

  it("возвращает последнюю неполную страницу", () => {
    expect(paginate([1, 2, 3], 2, 2)).toEqual([3]);
  });

  it("работает с пустым массивом", () => {
    expect(paginate([], 1, 2)).toEqual([]);
  });
});

describe("filterRecipes", () => {
  it("ищет без учёта регистра", () => {
    const result = filterRecipes(recipes, {
      query: "СЫРНИКИ",
      category: "Все",
      favoritesOnly: false,
      quickOnly: false
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Сырники");
  });

  it("ищет по части названия", () => {
    const result = filterRecipes(recipes, {
      query: "шоколад",
      category: "Все",
      favoritesOnly: false,
      quickOnly: false
    });

    expect(result.map((r: any) => r.title)).toEqual([
      "Печенье с шоколадом",
      "Шоколадный кекс"
    ]);
  });

  it("возвращает пустой массив при отсутствии совпадений", () => {
    const result = filterRecipes(recipes, {
      query: "тирамису",
      category: "Все",
      favoritesOnly: false,
      quickOnly: false
    });

    expect(result).toEqual([]);
  });

  it("фильтрует по категории", () => {
    const result = filterRecipes(recipes, {
      query: "",
      category: "Обед",
      favoritesOnly: false,
      quickOnly: false
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Борщ");
  });

  it("фильтрует по избранному", () => {
    const result = filterRecipes(recipes, {
      query: "",
      category: "Все",
      favoritesOnly: true,
      quickOnly: false
    });

    expect(result.map((r: any) => r.title)).toEqual(["Борщ", "Шоколадный кекс"]);
  });

  it("применяет сочетание нескольких фильтров", () => {
    const result = filterRecipes(recipes, {
      query: "кекс",
      category: "Десерт",
      favoritesOnly: true,
      quickOnly: false
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Шоколадный кекс");
  });
});