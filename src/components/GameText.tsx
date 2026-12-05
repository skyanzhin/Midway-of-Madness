import type { ReactNode } from 'react';

const NUMBER = String.raw`[+\-−]?\d+(?:[.,]\d+)?(?:\s*[/–]\s*\d+(?:[.,]\d+)?)*`;
const UNIT = String.raw`\s*(?:%|×|x|с(?:ек(?:унд[а-я]*)?)?\.?(?![а-яе])|seconds?|s(?![a-z])|золота|gold|ед\.?)?`;
const WORDS = String.raw`\s+(?:к\s+)?(?:макс\.?\s+|максимальн[а-яе]*\s+)?(?:сил[а-яе]*|ловкост[а-яе]*|интеллект[а-яе]*|здоров[а-яе]*|ман[а-яе]*|хп|hp|урон[а-яе]*|брон[а-яе]*|скорост[а-яе]*|атак[а-яе]*|передвижен[а-яе]*|дальност[а-яе]*|радиус[а-яе]*|отскок[а-яе]*|перезарядк[а-яе]*|лечени[а-яе]*|вампиризм[а-яе]*|сопротивлен[а-яе]*|восстановлен[а-яе]*|времени|длительност[а-яе]*|числ[а-яе]*|уров[а-яе]*|жизн[а-яе]*|эффективност[а-яе]*|стоимост[а-яе]*|опыт[а-яе]*|зв[ее]зд[а-яе]*|целям|целей|цели|заряд[а-яе]*|критическ[а-яе]*|шанс[а-яе]*|damage|health|mana|armor|evasion|magic resistance|attack speed|movement speed|attack range|cast range|cooldown|duration|lifesteal|spell lifesteal|spell damage|gold|attributes|strength|agility|intelligence|regeneration|barrier|targets|charges)(?:\s+(?:передвижен[а-яе]*|атак[а-яе]*|заклинан[а-яе]*|здоров[а-яе]*|ман[а-яе]*|урон[а-яе]*|лечени[а-яе]*|длительност[а-яе]*))?(?:\s+(?:от|при|за|на|в|во|к|ко|по)\s+[а-яе]+(?:\s+[а-яе]+)?)?`;
const VALUE_PATTERN = new RegExp(`${NUMBER}${UNIT}${WORDS}|${NUMBER}${UNIT}`, 'gi');

export function highlightValues(text: string): ReactNode[] {
  const result: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  VALUE_PATTERN.lastIndex = 0;
  while ((match = VALUE_PATTERN.exec(text))) {
    if (match.index > lastIndex) result.push(text.slice(lastIndex, match.index));
    result.push(<strong className="game-value" key={`${match.index}-${match[0]}`}>{match[0]}</strong>);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) result.push(text.slice(lastIndex));
  return result;
}

export function GameText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`game-text ${className}`}>
      {text.split('\n').map((line, index) => (
        <span className="game-text-line" key={`${index}-${line.slice(0, 16)}`}>
          {highlightValues(line)}
        </span>
      ))}
    </span>
  );
}
