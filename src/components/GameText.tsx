import type { ReactNode } from 'react';

const NUMBER = String.raw`[+\-−]?\d+(?:[.,]\d+)?(?:\s*[/–]\s*\d+(?:[.,]\d+)?)*`;
const UNIT = String.raw`\s*(?:%|×|x|с(?:ек(?:унд[а-я]*)?)?\.?(?![а-яё])|золота|ед\.?)?`;
const WORDS = String.raw`\s+(?:к\s+)?(?:макс\.?\s+|максимальн[а-яё]*\s+)?(?:сил[а-яё]*|ловкост[а-яё]*|интеллект[а-яё]*|здоров[а-яё]*|ман[а-яё]*|хп|hp|урон[а-яё]*|брон[а-яё]*|скорост[а-яё]*|атак[а-яё]*|передвижен[а-яё]*|дальност[а-яё]*|радиус[а-яё]*|отскок[а-яё]*|перезарядк[а-яё]*|лечени[а-яё]*|вампиризм[а-яё]*|сопротивлен[а-яё]*|восстановлен[а-яё]*|времени|длительност[а-яё]*|числ[а-яё]*|уров[а-яё]*|жизн[а-яё]*|эффективност[а-яё]*|стоимост[а-яё]*|опыт[а-яё]*|зв[её]зд[а-яё]*|целям|целей|цели|заряд[а-яё]*|критическ[а-яё]*|шанс[а-яё]*)(?:\s+(?:передвижен[а-яё]*|атак[а-яё]*|заклинан[а-яё]*|здоров[а-яё]*|ман[а-яё]*|урон[а-яё]*|лечени[а-яё]*|длительност[а-яё]*))?(?:\s+(?:от|при|за|на|в|во|к|ко|по)\s+[а-яё]+(?:\s+[а-яё]+)?)?`;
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
