import { load, save } from './storage.js';

const dict = {
  en: {
    language: 'Change language', tabInput: 'Input', tabResult: 'Cutting map', updateReady: 'A new version is available.', update: 'Update',
    light: 'Theme: light', dark: 'Theme: dark', system: 'Theme: system',
    project: 'Project', projectName: 'Project name', untitled: 'New job', newProject: 'New project', duplicate: 'Duplicate', copy: 'copy',
    deleteProject: 'Delete project', confirmDelete: 'Delete this project? This cannot be undone.', export: 'Export JSON', import: 'Import JSON', badFile: 'This file cannot be imported.',
    settings: 'Parameters', stockLength: 'Bar length (mm)', kerf: 'Blade kerf (mm)', strategy: 'Method', cancel: 'Cancel', leftShort: 'L angle', rightShort: 'R angle',
    offcuts: 'Offcuts in stock', addOffcut: 'Add offcut', parts: 'Parts', addPart: 'Add part',
    length: 'Length (mm)', qty: 'Qty', left: 'Left angle (°)', right: 'Right angle (°)', mark: 'Marking', anodized: 'Anodized', raw: 'Raw', coating: 'Coating', remove: 'Delete',
    paste: 'Paste from Excel / CSV', pasteHelp: 'One part per line: length, qty, left angle, right angle. Separate with Tab or semicolon.', pasteAdd: 'Add rows', pasteBad: 'Lines skipped: ',
    map: 'Cutting map', hint: 'Tap a part to mark it as cut.', print: 'Print', empty: 'Add a part to see the cutting map.',
    newBars: 'New bars', offcutBars: 'Offcuts used', totalLength: 'Total bar length', usedLength: 'Length of parts', remnants: 'Remnants', efficiency: 'Efficiency',
    bar: 'Bar', offcut: 'Offcut', remnant: 'Remnant', cut: 'cut',
    tooLong: 'Too long for any bar: ', badSettings: 'Bar length must be greater than zero.',
  },
  pl: {
    language: 'Zmień język', tabInput: 'Dane', tabResult: 'Mapa cięcia', updateReady: 'Dostępna jest nowa wersja.', update: 'Aktualizuj',
    light: 'Motyw: jasny', dark: 'Motyw: ciemny', system: 'Motyw: systemowy',
    project: 'Projekt', projectName: 'Nazwa projektu', untitled: 'Nowe zlecenie', newProject: 'Nowy projekt', duplicate: 'Powiel', copy: 'kopia',
    deleteProject: 'Usuń projekt', confirmDelete: 'Usunąć ten projekt? Tego nie da się cofnąć.', export: 'Eksport JSON', import: 'Import JSON', badFile: 'Nie można zaimportować tego pliku.',
    settings: 'Parametry', stockLength: 'Długość sztangi (mm)', kerf: 'Rzaz piły (mm)', strategy: 'Metoda', cancel: 'Anuluj', leftShort: 'Kąt L', rightShort: 'Kąt P',
    offcuts: 'Końcówki z magazynu', addOffcut: 'Dodaj końcówkę', parts: 'Elementy', addPart: 'Dodaj element',
    length: 'Długość (mm)', qty: 'Ilość', left: 'Kąt lewy (°)', right: 'Kąt prawy (°)', mark: 'Oznaczenie', anodized: 'Anoda', raw: 'Surowy', coating: 'Powłoka', remove: 'Usuń',
    paste: 'Wklej z Excela / CSV', pasteHelp: 'Element w wierszu: długość, ilość, kąt lewy, kąt prawy. Rozdzielaj tabulatorem lub średnikiem.', pasteAdd: 'Dodaj wiersze', pasteBad: 'Pominięte wiersze: ',
    map: 'Mapa cięcia', hint: 'Dotknij elementu, aby oznaczyć go jako wycięty.', print: 'Drukuj', empty: 'Dodaj element, aby zobaczyć mapę cięcia.',
    newBars: 'Nowe sztangi', offcutBars: 'Zużyte końcówki', totalLength: 'Długość sztang', usedLength: 'Długość elementów', remnants: 'Resztki', efficiency: 'Wykorzystanie',
    bar: 'Sztanga', offcut: 'Końcówka', remnant: 'Resztka', cut: 'wycięte',
    tooLong: 'Za długie na każdą sztangę: ', badSettings: 'Długość sztangi musi być większa od zera.',
  },
};

let lang = load('lang', 'en') === 'pl' ? 'pl' : 'en';

export const t = (key) => dict[lang][key] ?? key;
export const locale = () => lang;

export function toggleLang() {
  lang = lang === 'en' ? 'pl' : 'en';
  save('lang', lang);
}

export function translate(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.title = t(el.dataset.i18nLabel);
    (el.querySelector('input') ?? el).setAttribute('aria-label', el.title);
  });
}
