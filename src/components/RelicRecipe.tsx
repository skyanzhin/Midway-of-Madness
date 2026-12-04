import { GameText } from './GameText';

export function formatRelicRecipe(recipe: string) {
  return recipe.replace(/^(\d+) золота\s*/, '$1 золота + ').replace(/\s*или\s*/g, ' или ');
}

export function RelicRecipe({ recipe }: { recipe: string }) {
  if (!recipe) return null;
  return <span className="relic-recipe"><b>Как собрать</b><GameText text={formatRelicRecipe(recipe)} /></span>;
}
