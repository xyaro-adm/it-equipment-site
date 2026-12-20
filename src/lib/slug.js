// Транслитерация и slug: общий модуль для сайта и скрипта импорта каталога.
const MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/** @param {string} s */
export function translit(s) {
  return String(s)
    .toLowerCase()
    .split('')
    .map((ch) => (ch in MAP ? MAP[/** @type {keyof typeof MAP} */ (ch)] : ch))
    .join('');
}

/** @param {string} s */
export function slugify(s) {
  return translit(s)
    .replace(/\+/g, '-plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}
