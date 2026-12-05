import { GameText } from './GameText';
import { useLanguage } from '../lib/language';

export function formatRelicRecipe(recipe: string) {
  return recipe.replace(/^(\d+) (золота|gold)\s*/, (_, amount, unit) => `${amount} ${unit} + `).replace(/\s*(?:или|or)\s*/g, (match) => match.includes('or') ? ' or ' : ' или ');
}

export function RelicRecipe({ recipe }: { recipe: string }) {
  const { t } = useLanguage();
  if (!recipe) return null;
  return <span className="relic-recipe"><b>{t('Как собрать', 'How to craft')}</b><GameText text={formatRelicRecipe(recipe)} /></span>;
}
