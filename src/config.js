// ============================================================
// КОНФИГУРАЦИЯ: константы, цвета, настройки по умолчанию
// ============================================================

/**
 * Версия скрипта
 * Используется в Tampermonkey и отображается в меню настроек
 * Подставляется автоматически при сборке (build.sh)
 */
const VERSION = '__VERSION__';

/**
 * Основная конфигурация скрипта
 * Содержит все настраиваемые параметры в одном месте
 */
const CONFIG = {
    /** Префикс для всех CSS-классов окрашивания */
    CLASS_PREFIX: 'mscp',

    /** Ключ настройки в хранилище Tampermonkey */
    STORAGE_KEY: 'MSCP',

    /**
     * Список предметов с математическим округлением (вместо лицейского)
     * Математическое: 4.5 → 5, Лицейское: 4.65 → 5
     */
    MATH_ROUND_SUBJECTS: [
        'Изобразительное искусство',
        'Музыка',
        'Труд',
        'Физическая культура'
    ],

    /**
     * CSS-селекторы для поиска элементов на странице
     * Сайт переименовал data-test-component в data-test-id; старый атрибут оставлен
     * вторым вариантом на случай постепенного перехода
     */
    SELECTORS: {
        /** Активный вид журнала: у выбранной кнопки в списке классов есть токен "false" */
        MODAL_TRIGGER: '[data-test-id^="JournalControlPanelView-"][class~="false"]',
        /** Контейнер названия журнала: префикс у сайта бывает "undefined-", поэтому ищем по окончанию */
        PARENT_BUTTON_CONTAINER: '[data-test-id$="subheaderTitle-titleContainer"], [data-test-component$="subheaderTitle-titleContainer"]',
        /** Заголовок журнала внутри контейнера: сайт выводит <h5> или <h6> в зависимости от размера подзаголовка */
        JOURNAL_TITLE: 'h5, h6',
        /** Кнопка открытия штатной панели настроек журнала */
        SETTINGS_BUTTON: '[data-test-id="JournalLayersPopupSettings"], [data-test-component="JournalLayersPopupSettings"]',
        /** Переключатели "Дополнительно" в панели настроек (по порядку: по теме, по периоду, выбывшие) */
        SETTINGS_TOGGLE: 'input[data-test-id="settingsSidePageToggleGridSettings"], input[data-test-component="settingsSidePageToggleGridSettings"]',
        /** Кнопка "Сохранить" в панели настроек */
        SETTINGS_SAVE: 'button[data-test-id="settingsSidePage"], button[data-test-component="settingsSidePage"]',
        /** Кнопка закрытия панели настроек */
        SETTINGS_CLOSE: 'button[data-test-id="settingsSidePage-iconButtonInPopover-iconButtonComponent"], button[data-test-component="settingsSidePage-iconButtonInPopover-iconButtonComponent"]',
        /** Кнопка фильтров журнала */
        JOURNAL_FILTERS_BUTTON: '[data-test-id="JournalControlPanelFilters"], [data-test-component="JournalControlPanelFilters"]',
        /** Всплывающее окно фильтров журнала */
        JOURNAL_FILTERS_POPUP: '[data-test-id="journalControlPanelFiltersPopup"], [data-test-component="journalControlPanelFiltersPopup"]',
        /** Строка периода в фильтрах: в data-test-id после дефиса лежит id периода */
        JOURNAL_PERIOD_ROW: '[data-test-id^="JournalControlPanelFiltersPopupTopic-"], [data-test-component^="JournalControlPanelFiltersPopupTopic-"]',
        /** Кнопка "Применить" в фильтрах журнала */
        JOURNAL_FILTERS_SAVE: '[data-test-id="JournalControlPanelFiltersPopupSave"], [data-test-component="JournalControlPanelFiltersPopupSave"]',
        /** Кнопка закрытия фильтров без применения */
        JOURNAL_FILTERS_CLOSE: '[data-test-id="journalControlPanelFiltersPopup-iconButtonInPopover-iconButtonComponent"], [data-test-component="journalControlPanelFiltersPopup-iconButtonInPopover-iconButtonComponent"]',
        /** Выбор типа фильтрации в фильтрах журнала */
        JOURNAL_FILTER_TYPE: '[data-test-id="JournalControlPanelFiltersPopupSelectFilterBy-selectSingleWrapper"], [data-test-component="JournalControlPanelFiltersPopupSelectFilterBy-selectSingleWrapper"]',
        /** Выпадающий список типов фильтрации */
        JOURNAL_FILTER_TYPE_DROPDOWN: '[data-test-id="JournalControlPanelFiltersPopupSelectFilterBy-selectDropdown"], [data-test-component="JournalControlPanelFiltersPopupSelectFilterBy-selectDropdown"]',
        MAIN_SECTION: 'main',
        JOURNAL_TABLE: 'table',
        LESSON_CELL: '[data-test-id^="scheduleLessonCell"], [data-test-component^="scheduleLessonCell"]',
        /** Карточка урока в недельном расписании */
        SCHEDULE_CARD: '[data-test-id^="scheduleDay-"][data-test-id*="-Card-"], [data-test-component^="scheduleDay-"][data-test-component*="-Card-"]',
        /** Кнопка "предыдущая неделя" в шапке расписания */
        SCHEDULE_WEEK_PREV: '[data-test-id="scheduleHeaderPrevWeek"], [data-test-component="scheduleHeaderPrevWeek"]',
        /** Подпись выбранной недели в шапке расписания ("26 - 01 ноября 2026 года") */
        SCHEDULE_WEEK_LABEL: '[data-test-id="scheduleHeaderPopperDateLeftOn"], [data-test-component="scheduleHeaderPopperDateLeftOn"]',
        /** Кнопка календаря в верхней белой полосе сайта (подставляется в CSS, поэтому один селектор) */
        CALENDAR_BUTTON: 'button[data-test-id="appBarCalendarToggle"]'
    },

    /** URL-паттерн страницы расписания уроков */
    SCHEDULE_URL_PATTERN: /^https:\/\/authedu\.mosreg\.ru\/teacher\/account\/schedule/,

    /** Расписание коллег: ключи localStorage и время жизни кеша */
    COLLEAGUES: {
        /** Кеш списка учителей и недель расписания; v2 — после того как перестали отбрасывать
         *  уроки с переносом (иначе старые недели в кеше остались бы без субботних копий) */
        CACHE_KEY: 'MSCP_colleagues_v2',
        /** Закреплённые учителя и последний выбранный (при сбросе кеша остаются) */
        FAVORITES_KEY: 'MSCP_colleagues_favorites',
        /** Список учителей обновляется раз в неделю */
        TEACHERS_TTL_MS: 7 * 24 * 60 * 60 * 1000,
        /** Текущая и будущие недели обновляются раз в несколько часов (прошедшие — никогда) */
        WEEK_TTL_MS: 6 * 60 * 60 * 1000,
        /** Сколько недель держать в кеше */
        MAX_WEEKS: 80
    },

    /** Ограничение длины одного быстрого комментария (символов) */
    COMMENT_PRESET_MAX_LENGTH: 300,

    /** URL-паттерн для страниц журнала */
    URL_PATTERN: /^https:\/\/authedu\.mosreg\.ru\/teacher\/study-process\/journal\/(?:grade|my)\/[0-9]+(\?.*)?$/,

    /**
     * Время начала уроков по школьному звонку: первый элемент — 1-й урок, второй — 2-й и так далее
     * Номер в карточке сайта не годится: он считает уроки учителя внутри дня, а не школьные.
     * Урок с другим временем получает номер ближайшего по времени начала
     */
    LESSON_STARTS: ['08:30', '09:30', '10:30', '11:35', '12:30', '13:35', '14:30', '15:25'],

    /**
     * Настройки подсветки форм контроля
     */
    CONTROL_FORMS: {
        /** Подпись формы контроля (сокращение) в шапке журнала; классы на сайте хешированные и меняются, атрибут стабилен */
        SPAN_SELECTOR: 'thead [data-test-id^="controlFormContentHeadCell"] span, thead [data-test-component^="controlFormContentHeadCell"] span',
        /**
         * Формы, оценку по которым можно ставить и менять только в день урока, — сокращения из шапки журнала
         * Это формы из SAME_DAY_FORMS проекта school-journal; сокращения взяты из справочника сайта
         * (/core/teacher/v1/control_forms, весь справочник за 2026/27: у каждой формы одно сокращение)
         */
        RESTRICTED_NAMES: [
            'Выразительное чтение', 'Диалог/полилог', 'Доклад', 'Зачет', 'Монолог', 'Опрос', 'Пересказ',
            'Письменный ответ', 'Решение задач', 'Смысловое чтение', 'Тестирование физических качеств',
            'Техника чтения', 'Устный ответ', 'Устный счет', 'Учебная работа', 'Учебное задание',
            'Учебное упражнение', 'Чтение'
        ],
        /** Те же формы сокращениями, как в шапке журнала */
        RESTRICTED: [
            'ВрзЧт',  // Выразительное чтение
            'Диалог', // Диалог/полилог
            'Докл',   // Доклад
            'Зачет',  // Зачет
            'Монол',  // Монолог
            'Опрос',  // Опрос
            'Переск', // Пересказ
            'ПО',     // Письменный ответ
            'РЗ',     // Решение задач
            'СмысЧт', // Смысловое чтение
            'ТестФК', // Тестирование физических качеств
            'ТехЧт',  // Техника чтения
            'Устн',   // Устный ответ
            'УСчет',  // Устный счет
            'УР',     // Учебная работа
            'УчЗ',    // Учебное задание
            'Упр',    // Учебное упражнение
            'Чт'      // Чтение
        ]
    }
};

/**
 * Цветовая палитра для оценок
 * Каждый цвет соответствует определённой оценке
 */
const COLORS = {
    /** Отлично (5) - зелёный */
    GREEN: '#CCFFCC',
    /** Хорошо (4) - голубой */
    BLUE: '#c2e0ff',
    /** Удовлетворительно (3) - жёлтый */
    YELLOW: '#FFFFCC',
    /** Неудовлетворительно (2) - красный */
    RED: '#FF9999',
    /** Предупреждающий (недостаточно оценок) - оранжевый */
    WARNING: '#fdd9b5',
    /** Опасный (критично мало оценок) - розовый */
    DANGER: '#fccfd3',
    /** Базовый цвет фона */
    DEFAULT_BG: '#ffffff',
    /** Цвет уголка "почти достиг" - жёлтый/оранжевый */
    CORNER: '#ffceff',
    /** Цвет уголка при несоответствии среднего балла - серый */
    CORNER_MISMATCH: '#cccccc',
    /** Цвет подсветки запрещённых форм контроля - красный */
    RESTRICTED_CONTROL: '#ff0000'
};

/**
 * Пороговые значения для определения цвета итоговой оценки
 * Зависят от метода округления (математический или лицейский)
 */
const GRADE_THRESHOLDS = {
    /** Математическое округление (стандартное) */
    MATH_ROUND: {
        FIVE: 4.5,   // >= 4.5 → 5
        FOUR: 3.5,   // >= 3.5 → 4
        THREE: 2.5   // >= 2.5 → 3
    },
    /** Лицейское округление (более строгие требования) */
    LYCEUM_ROUND: {
        FIVE: 4.65,  // >= 4.65 → 5
        FOUR: 3.6,   // >= 3.6 → 4
        THREE: 2.6   // >= 2.6 → 3
    }
};

/**
 * Карта CSS-классов для оценок
 * Используется для быстрого добавления/удаления классов
 */
const GRADE_CLASSES = {
    // Обычные ячейки с оценками (градиент)
    '5': 'mscp-grade-5',
    '4': 'mscp-grade-4',
    '3': 'mscp-grade-3',
    '2': 'mscp-grade-2',
    // Итоговые оценки (сплошной цвет)
    final: {
        '5': 'mscp-final-5',
        '4': 'mscp-final-4',
        '3': 'mscp-final-3',
        '2': 'mscp-final-2'
    },
    // Средний балл
    average: {
        '5': 'mscp-average-5',
        '4': 'mscp-average-4',
        '3': 'mscp-average-3',
        '2': 'mscp-average-2'
    }
};

/**
 * Карта цветов для оценок (для использования в CSS и расчётах)
 */
const GRADE_COLORS = {
    '5': COLORS.GREEN,
    '4': COLORS.BLUE,
    '3': COLORS.YELLOW,
    '2': COLORS.RED
};

/**
 * Комбинации оценок для проверки
 * Упорядочены по приоритету: меньше оценок → минимальные оценки
 */
const GRADE_COMBOS = {
    /** Комбинации из 1 оценки (от меньшей к большей) */
    single: [
        { grades: [3], label: '3' },
        { grades: [4], label: '4' },
        { grades: [5], label: '5' }
    ],
    /** Комбинации из 2 оценок (от меньшей суммы к большей) */
    double: [
        { grades: [3, 3], label: '3, 3', sum: 6 },
        { grades: [3, 4], label: '3, 4', sum: 7 },
        { grades: [4, 4], label: '4, 4', sum: 8 },
        { grades: [3, 5], label: '3, 5', sum: 8 },
        { grades: [4, 5], label: '4, 5', sum: 9 },
        { grades: [5, 5], label: '5, 5', sum: 10 }
    ]
};

/**
 * Настройки по умолчанию
 * Используются при первом запуске или отсутствии сохранённых настроек
 */
const DEFAULT_SETTINGS = {
    /** Цветной режим для: окрашивание накопляемости оценок (прогресс-бар) */
    colorAccumulation: true,
    /** Цветной режим для: окрашивание оценок за уроки */
    colorLessonGrades: true,
    /** Цветной режим для: окрашивание среднего балла */
    colorAverageGrade: true,
    /** Цветной режим для: окрашивание пограничных оценок (уголок) */
    colorBorderlineGrades: true,
    /** Выключать средний балл при загрузке страницы */
    hideAverageMark: true,
    /** Оставлять в журнале только текущий аттестационный период */
    currentPeriodOnly: false,
    /** Убрать баннер на странице */
    hideBanner: false,
    /** Вид расписания уроков: classic — сайта, compact — сжатое, custom — заменённое своим */
    scheduleStyle: 'custom',
    /** Пометка предмета в заменённом расписании: color — цвет, label — подпись, both — и то и другое, none — никак */
    scheduleSubjectMark: 'color',
    /** Цветной прямоугольник у класса в заменённом расписании */
    scheduleClassColor: true,
    /** Время начала и конца урока на карточке в заменённом расписании */
    scheduleShowTime: true,
    /** Кнопка выбора ученика для ответа в шапке журнала (по умолчанию её нет) */
    showPickButton: false,
    /** Выбор ученика для ответа: biased — предвзято (по оценкам и давности), random — все равновероятны */
    pickMode: 'biased',
    /** Свои быстрые комментарии в карточке оценки (по умолчанию кнопок нет) */
    commentPresets: [],
    /** Кнопка комментария сразу сохраняет оценку в карточке */
    commentFinishWithButton: false,
    /** Сам подтверждать диалог "Изменение состава учащихся" при выдаче ДЗ на сайте */
    homeworkAutoConfirm: true,
    /** Сам подтверждать диалог "Выдача домашнего задания ученикам" после "Выдать задание" */
    homeworkAutoIssue: true,
    /** Сам нажимать "Открыть описание" в окне прикрепления материалов к ДЗ */
    homeworkAutoDescription: false,
    /** Сам подтверждать диалог "Добавить материалы из урока КТП?" и откреплять эти материалы */
    homeworkAutoKtp: false,
    /** В окне "Уроки дня" показывать поле "Одно ДЗ для всех уроков" */
    homeworkFillAll: false,
    /** Плашка в карточке оценки: форму контроля «только в день урока» нельзя менять на прошлую дату */
    warnPastRestrictedForm: true
};

/** Способы выбора ученика для ответа */
const PICK_MODES = [
    { value: 'biased', label: 'Предвзято' },
    { value: 'random', label: 'Случайно' }
];

/** Способы пометить предмет в заменённом расписании */
const SCHEDULE_SUBJECT_MARKS = [
    { value: 'color', label: 'Цвет' },
    { value: 'label', label: 'Подпись' },
    { value: 'both', label: 'Цвет и подпись' },
    { value: 'none', label: 'Не помечать' }
];

/** Виды расписания уроков для окна настроек */
const SCHEDULE_STYLES = [
    {
        value: 'classic',
        label: 'Классическое',
        description: 'Как на сайте'
    },
    {
        value: 'compact',
        label: 'Компактное',
        description: 'Сжато до размера окна, без тем'
    },
    {
        value: 'custom',
        label: 'Заменённое',
        description: 'Своя сетка по номерам уроков; клик открывает журнал'
    }
];
