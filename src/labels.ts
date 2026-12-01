/**
 * The words the components show or announce themselves: screen-reader names, built-in buttons
 * and empty states. Every language here is complete; an app adds or overrides languages through
 * `LocaleProvider`'s `labels`. `{name}` marks a value filled in at render time.
 */
export type PanelFrameLabels = {
  skipToContent: string;
  primaryNavigation: string;
  openNavigation: string;
  closeNavigation: string;
  closeNavigationBackdrop: string;
  collapseSidebar: string;
  expandSidebar: string;
  accountAccess: string;
  closeDialog: string;
  cancel: string;
  chooseOption: string;
  selectDefaultName: string;
  /** `{label}`: the select's name. */
  selectOptions: string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  /** `{page}` of `{count}`. */
  pageStatus: string;
  /** `{page}`, when the page count is unknown. */
  pageNumber: string;
  yes: string;
  no: string;
  emptyTable: string;
  filters: string;
  theme: string;
  colorTheme: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  moreInformation: string;
  /** `{label}`: what the help button explains. */
  help: string;
  language: string;
  paletteDark: string;
  paletteLight: string;
  /** Palette names that are plain words; proper names (Nord, Dracula...) stay as they are. */
  paletteSolarizedLight: string;
  palettePaper: string;
  paletteDawn: string;
  paletteMint: string;
};

const en: PanelFrameLabels = {
  skipToContent: "Skip to main content",
  primaryNavigation: "Primary navigation",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
  closeNavigationBackdrop: "Close dashboard navigation",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  accountAccess: "Account access",
  closeDialog: "Close dialog",
  cancel: "Cancel",
  chooseOption: "Choose an option",
  selectDefaultName: "Select",
  selectOptions: "{label} options",
  pagination: "Pagination",
  previousPage: "Previous",
  nextPage: "Next",
  pageStatus: "Page {page} of {count}",
  pageNumber: "Page {page}",
  yes: "Yes",
  no: "No",
  emptyTable: "Nothing here yet.",
  filters: "Filters",
  theme: "Theme",
  colorTheme: "Color theme",
  themeSystem: "System",
  themeLight: "Light",
  themeDark: "Dark",
  moreInformation: "More information",
  help: "Help: {label}",
  language: "Language",
  paletteDark: "Dark palette",
  paletteLight: "Light palette",
  paletteSolarizedLight: "Solarized Light",
  palettePaper: "Paper",
  paletteDawn: "Dawn",
  paletteMint: "Mint",
};

const he: PanelFrameLabels = {
  skipToContent: "דילוג לתוכן הראשי",
  primaryNavigation: "ניווט ראשי",
  openNavigation: "פתיחת הניווט",
  closeNavigation: "סגירת הניווט",
  closeNavigationBackdrop: "סגירת תפריט הניווט",
  collapseSidebar: "כיווץ הסרגל הצדדי",
  expandSidebar: "הרחבת הסרגל הצדדי",
  accountAccess: "גישה לחשבון",
  closeDialog: "סגירת החלון",
  cancel: "ביטול",
  chooseOption: "בחירת אפשרות",
  selectDefaultName: "בחירה",
  selectOptions: "אפשרויות {label}",
  pagination: "מעבר בין עמודים",
  previousPage: "הקודם",
  nextPage: "הבא",
  pageStatus: "עמוד {page} מתוך {count}",
  pageNumber: "עמוד {page}",
  yes: "כן",
  no: "לא",
  emptyTable: "אין כאן עדיין כלום.",
  filters: "סינון",
  theme: "ערכת נושא",
  colorTheme: "ערכת צבעים",
  themeSystem: "לפי המערכת",
  themeLight: "בהיר",
  themeDark: "כהה",
  moreInformation: "מידע נוסף",
  help: "עזרה: {label}",
  language: "שפה",
  paletteDark: "ערכת צבעים כהה",
  paletteLight: "ערכת צבעים בהירה",
  paletteSolarizedLight: "Solarized בהיר",
  palettePaper: "נייר",
  paletteDawn: "שחר",
  paletteMint: "מנטה",
};

const ar: PanelFrameLabels = {
  skipToContent: "تخطَّ إلى المحتوى الرئيسي",
  primaryNavigation: "التنقل الرئيسي",
  openNavigation: "فتح قائمة التنقل",
  closeNavigation: "إغلاق قائمة التنقل",
  closeNavigationBackdrop: "إغلاق لوحة التنقل",
  collapseSidebar: "طي الشريط الجانبي",
  expandSidebar: "توسيع الشريط الجانبي",
  accountAccess: "الوصول إلى الحساب",
  closeDialog: "إغلاق مربع الحوار",
  cancel: "إلغاء",
  chooseOption: "اختر خيارًا",
  selectDefaultName: "اختيار",
  selectOptions: "خيارات {label}",
  pagination: "التنقل بين الصفحات",
  previousPage: "السابق",
  nextPage: "التالي",
  pageStatus: "الصفحة {page} من {count}",
  pageNumber: "الصفحة {page}",
  yes: "نعم",
  no: "لا",
  emptyTable: "لا يوجد شيء هنا بعد.",
  filters: "عوامل التصفية",
  theme: "المظهر",
  colorTheme: "سمة الألوان",
  themeSystem: "حسب النظام",
  themeLight: "فاتح",
  themeDark: "داكن",
  moreInformation: "مزيد من المعلومات",
  help: "مساعدة: {label}",
  language: "اللغة",
  paletteDark: "لوحة الألوان الداكنة",
  paletteLight: "لوحة الألوان الفاتحة",
  paletteSolarizedLight: "Solarized فاتح",
  palettePaper: "ورق",
  paletteDawn: "فجر",
  paletteMint: "نعناع",
};

const ru: PanelFrameLabels = {
  skipToContent: "Перейти к основному содержимому",
  primaryNavigation: "Основная навигация",
  openNavigation: "Открыть навигацию",
  closeNavigation: "Закрыть навигацию",
  closeNavigationBackdrop: "Закрыть панель навигации",
  collapseSidebar: "Свернуть боковую панель",
  expandSidebar: "Развернуть боковую панель",
  accountAccess: "Доступ к аккаунту",
  closeDialog: "Закрыть окно",
  cancel: "Отмена",
  chooseOption: "Выберите вариант",
  selectDefaultName: "Выбор",
  selectOptions: "Варианты: {label}",
  pagination: "Страницы",
  previousPage: "Назад",
  nextPage: "Далее",
  pageStatus: "Страница {page} из {count}",
  pageNumber: "Страница {page}",
  yes: "Да",
  no: "Нет",
  emptyTable: "Здесь пока ничего нет.",
  filters: "Фильтры",
  theme: "Тема",
  colorTheme: "Цветовая тема",
  themeSystem: "Системная",
  themeLight: "Светлая",
  themeDark: "Тёмная",
  moreInformation: "Подробнее",
  help: "Справка: {label}",
  language: "Язык",
  paletteDark: "Тёмная палитра",
  paletteLight: "Светлая палитра",
  paletteSolarizedLight: "Solarized светлая",
  palettePaper: "Бумага",
  paletteDawn: "Рассвет",
  paletteMint: "Мята",
};

const es: PanelFrameLabels = {
  skipToContent: "Saltar al contenido principal",
  primaryNavigation: "Navegación principal",
  openNavigation: "Abrir navegación",
  closeNavigation: "Cerrar navegación",
  closeNavigationBackdrop: "Cerrar el panel de navegación",
  collapseSidebar: "Contraer barra lateral",
  expandSidebar: "Expandir barra lateral",
  accountAccess: "Acceso a la cuenta",
  closeDialog: "Cerrar diálogo",
  cancel: "Cancelar",
  chooseOption: "Elige una opción",
  selectDefaultName: "Selección",
  selectOptions: "Opciones de {label}",
  pagination: "Paginación",
  previousPage: "Anterior",
  nextPage: "Siguiente",
  pageStatus: "Página {page} de {count}",
  pageNumber: "Página {page}",
  yes: "Sí",
  no: "No",
  emptyTable: "Aún no hay nada aquí.",
  filters: "Filtros",
  theme: "Tema",
  colorTheme: "Tema de color",
  themeSystem: "Sistema",
  themeLight: "Claro",
  themeDark: "Oscuro",
  moreInformation: "Más información",
  help: "Ayuda: {label}",
  language: "Idioma",
  paletteDark: "Paleta oscura",
  paletteLight: "Paleta clara",
  paletteSolarizedLight: "Solarized claro",
  palettePaper: "Papel",
  paletteDawn: "Amanecer",
  paletteMint: "Menta",
};

/** The languages the components speak out of the box. */
export const builtInLabels: Readonly<Record<string, PanelFrameLabels>> = {
  en,
  he,
  ar,
  ru,
  es,
};

/**
 * The labels for a language: an exact match (`pt-BR`), else its base language (`pt`), else
 * English. Overrides win over the built-in words, key by key.
 */
export function labelsFor(
  language: string,
  overrides: Readonly<Record<string, Partial<PanelFrameLabels>>> = {},
): PanelFrameLabels {
  const base = language.split("-")[0] ?? language;
  return {
    ...en,
    ...(builtInLabels[base] ?? {}),
    ...(builtInLabels[language] ?? {}),
    ...(overrides[base] ?? {}),
    ...(overrides[language] ?? {}),
  };
}
