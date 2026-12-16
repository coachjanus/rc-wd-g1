// shared/helpers/slugify.ts
const UKRAINIAN_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ye',
  ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l',
  м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
  ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '',
  ю: 'yu', я: 'ya', ё: 'yo', э: 'e', ы: 'y', ъ: '',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .split('')
    .map((char) => UKRAINIAN_MAP[char] ?? char)
    .join('')
    .replace(/[^a-z0-9]+/g, '-') // Замінюємо пробіли та спецсимволи на дефіс
    .replace(/^-+|-+$/g, '');    // Прибираємо дефіси на початку та в кінці
}