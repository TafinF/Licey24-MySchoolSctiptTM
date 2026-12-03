// ============================================================
// НАСТРОЙКИ: хранение и применение (средний балл по теме)
// ============================================================

/**
 * Загружает настройки из хранилища (Tampermonkey, запасной вариант — localStorage)
 * Объединяет с DEFAULT_SETTINGS для заполнения отсутствующих полей
 * @returns {Object} Объект с настройками
 */
function loadSettings() {
    try {
        const settings = readStored(CONFIG.STORAGE_KEY);
        const savedSettings = settings ? JSON.parse(settings) : {};
        return { ...DEFAULT_SETTINGS, ...savedSettings };
    } catch (error) {
        console.error('Ошибка загрузки настроек:', error);
        return { ...DEFAULT_SETTINGS };
    }
}

/**
 * Сохраняет настройки в хранилище (Tampermonkey, запасной вариант — localStorage)
 * @param {Object} settings - объект с настройками для сохранения
 * @returns {void}
 */
function saveSettings(settings) {
    try {
        writeStored(CONFIG.STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
        console.error('Ошибка сохранения настроек:', error);
    }
}

/**
 * Выключает средний балл по теме
 * - Меняет journalSettings.additionalGridSettings в localStorage (учтётся при следующей загрузке)
 * - Если средний балл сейчас показан, выключает его через штатную панель настроек,
 *   потому что сайт читает localStorage только при загрузке страницы
 * @returns {void}
 */
async function applyHideAverageMarkSetting() {
    const settings = loadSettings();

    if (!settings.hideAverageMark) return;

    try {
        const journalSettings = JSON.parse(localStorage.getItem('journalSettings') || 'null');
        const gridSettings = journalSettings?.additionalGridSettings;

        if (!gridSettings) return;

        const wasTopicShown = gridSettings.isShowAverageMarkTopic;

        gridSettings.isShowAverageMarkTest = false;
        gridSettings.isShowAverageMarkTopic = false;
        localStorage.setItem('journalSettings', JSON.stringify(journalSettings));

        if (wasTopicShown) {
            await hideAverageMarkTopicInUi();
        }
    } catch (error) {
        console.error('Ошибка применения настроек скрытия:', error);
    }
}

/** @type {boolean} Идёт ли сейчас выключение среднего балла через панель настроек */
let isHidingAverageMarkInUi = false;

/**
 * Выключает "Средний балл по теме" через штатную панель настроек журнала
 * Панель на это время скрывается, чтобы не мигала на экране
 * @returns {Promise<void>}
 */
async function hideAverageMarkTopicInUi() {
    if (isHidingAverageMarkInUi) return;
    isHidingAverageMarkInUi = true;

    const styleId = 'mscp-silent-settings';
    if (!document.getElementById(styleId)) {
        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent = `
            body.mscp-silent-settings > div[data-test-id="settingsSidePage"],
            body.mscp-silent-settings > div[data-test-component="settingsSidePage"] {
                visibility: hidden !important;
            }
        `;
        document.head.appendChild(styleEl);
    }

    document.body.classList.add('mscp-silent-settings');

    try {
        const openButton = await Utils.waitUntil(
            () => document.querySelector(CONFIG.SELECTORS.SETTINGS_BUTTON)
        );
        openButton.click();

        const toggles = await Utils.waitUntil(() => {
            const found = document.querySelectorAll(CONFIG.SELECTORS.SETTINGS_TOGGLE);
            return found.length ? [...found] : null;
        });
        const topicToggle = toggles.find(
            toggle => toggle.closest('label')?.textContent.includes('по теме')
        ) ?? toggles[0];

        if (topicToggle.checked) {
            topicToggle.click();
            document.querySelector(CONFIG.SELECTORS.SETTINGS_SAVE).click();
        } else {
            document.querySelector(CONFIG.SELECTORS.SETTINGS_CLOSE)?.click();
        }

        // Ждём, пока панель закроется, и только потом показываем её контейнер обратно
        await Utils.waitUntil(() => !document.querySelector(CONFIG.SELECTORS.SETTINGS_TOGGLE), 3000);
    } catch (error) {
        console.error('Не удалось выключить средний балл по теме:', error);
    } finally {
        document.body.classList.remove('mscp-silent-settings');
        isHidingAverageMarkInUi = false;
    }
}

/** @type {boolean} Идёт ли сейчас включение текущего триместра в фильтрах */
let isApplyingCurrentPeriod = false;

/**
 * Оставляет в журнале только текущий аттестационный период
 * - Находит период, в который попадает сегодня
 * - Открывает штатный фильтр журнала и оставляет галочку только на нём
 * - Вне периодов (каникулы) ничего не меняет
 * @returns {Promise<void>}
 */
async function applyCurrentPeriodSetting() {
    if (!loadSettings().currentPeriodOnly) return;
    if (isApplyingCurrentPeriod) return;
    isApplyingCurrentPeriod = true;

    try {
        const periods = await fetchAttestationPeriods();
        const current = findCurrentAttestationPeriod(periods);

        if (current) {
            const periodIds = periods.map(period => String(period.id));
            await selectOnlyAttestationPeriod(current.id, periodIds);
        }
    } catch (error) {
        console.error('Не удалось включить текущий триместр:', error);
    } finally {
        isApplyingCurrentPeriod = false;
    }
}

/**
 * Читает JSON из localStorage сайта
 * @param {string} key - ключ
 * @returns {*} разобранное значение или null
 */
function readSiteStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || 'null');
    } catch (error) {
        return null;
    }
}

/**
 * Запрашивает у сайта график аттестационных периодов текущего учебного года
 * @returns {Promise<Array<Object>|null>} периоды с begin_date и end_date или null
 */
async function fetchAttestationPeriods() {
    const sessions = readSiteStorage('sessions');
    const year = readSiteStorage('currentAcademicYear')?.id ?? localStorage.getItem('MES_API_YEAR_ID');
    const schoolId = readSiteStorage('profileInfo')?.school_id;
    const token = sessions?.authentication_token;

    if (!token || !year || !schoolId) return null;

    const headers = {
        Authorization: `Bearer ${token}`,
        'x-mes-subsystem': 'journalw',
        aid: String(year)
    };
    const profileId = localStorage.getItem('MES_API_PROFILE_ID');
    if (profileId) headers['profile-id'] = profileId;

    const url = `/api/ej/core/teacher/v1/attestation_periods_schedules?academic_year_id=${year}&school_id=${schoolId}`;
    const response = await fetch(url, { headers, credentials: 'include' });
    if (!response.ok) return null;

    const schedules = await response.json();
    return Array.isArray(schedules) ? schedules[0]?.periods ?? null : null;
}

/**
 * Разбирает дату сайта "ДД.ММ.ГГГГ"
 * @param {string} value - дата строкой
 * @returns {Date|null} дата или null
 */
function parseSiteDate(value) {
    const [day, month, year] = String(value).split('.').map(Number);
    if (!day || !month || !year) return null;

    const date = new Date(year, month - 1, day);
    return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Находит аттестационный период, в который попадает сегодняшняя дата
 * @param {Array<Object>} periods - периоды с begin_date и end_date
 * @returns {Object|null} текущий период или null
 */
function findCurrentAttestationPeriod(periods) {
    if (!Array.isArray(periods)) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return periods.find(period => {
        const begin = parseSiteDate(period.begin_date);
        const end = parseSiteDate(period.end_date);
        return begin && end && begin <= today && today <= end;
    }) ?? null;
}

/**
 * Оставляет в фильтрах журнала только указанный период
 * @param {number|string} periodId - id аттестационного периода
 * @param {Array<string>} periodIds - id всех аттестационных периодов
 * @returns {Promise<void>}
 */
async function selectOnlyAttestationPeriod(periodId, periodIds) {
    const styleId = 'mscp-silent-filters';
    if (!document.getElementById(styleId)) {
        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent = `
            body.mscp-silent-filters [data-test-id="journalControlPanelFiltersPopup"],
            body.mscp-silent-filters [data-test-component="journalControlPanelFiltersPopup"],
            body.mscp-silent-filters [data-test-id="JournalControlPanelFiltersPopupSelectFilterBy-selectDropdown"],
            body.mscp-silent-filters [data-test-component="JournalControlPanelFiltersPopupSelectFilterBy-selectDropdown"] {
                visibility: hidden !important;
            }
        `;
        document.head.appendChild(styleEl);
    }

    document.body.classList.add('mscp-silent-filters');

    try {
        const openButton = await Utils.waitUntil(
            () => document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTERS_BUTTON)
        );

        if (!document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTERS_POPUP)) {
            openButton.click();
        }

        let rows = await waitForPeriodRows(periodIds);
        if (!rows) {
            await switchToAttestationPeriodFilter();
            rows = await waitForPeriodRows(periodIds);
        }

        if (!rows) {
            const closeButton = document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTERS_CLOSE);
            if (closeButton) closeButton.click();
            else openButton.click();
            return;
        }

        let changed = false;
        for (const row of rows) {
            const id = getPeriodId(row);
            const checkbox = row.querySelector('input[type="checkbox"]');
            if (!checkbox || !id) continue;

            const shouldCheck = id === String(periodId);
            if (checkbox.checked !== shouldCheck) {
                checkbox.click();
                changed = true;
            }
        }

        if (changed) {
            document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTERS_SAVE)?.click();
        } else {
            document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTERS_CLOSE)?.click();
        }

        // Ждём, пока окно фильтров закроется, и только потом показываем его обратно
        try {
            await Utils.waitUntil(
                () => !document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTERS_POPUP),
                3000
            );
        } catch (error) {
            // Окно могло остаться открытым — это не мешает работе
        }
    } finally {
        document.body.classList.remove('mscp-silent-filters');
    }
}

/**
 * Ждёт появления строк периодов в окне фильтров
 * Строки тем и учебных периодов используют тот же префикс, поэтому сверяем id со списком триместров
 * @param {Array<string>} periodIds - id всех аттестационных периодов
 * @param {number} [timeout=3000] - сколько ждать в мс
 * @returns {Promise<Array<HTMLElement>|null>} строки периодов или null
 */
function waitForPeriodRows(periodIds, timeout = 3000) {
    return Utils.waitUntil(() => {
        const rows = [...document.querySelectorAll(CONFIG.SELECTORS.JOURNAL_PERIOD_ROW)]
            .filter(row => periodIds.includes(getPeriodId(row)));
        return rows.length ? rows : null;
    }, timeout).catch(() => null);
}

/**
 * Достаёт id периода из data-test-id строки фильтра
 * @param {HTMLElement} row - строка периода
 * @returns {string|null} id периода или null
 */
function getPeriodId(row) {
    const attribute = Utils.testAttribute(row) || '';
    const found = /(\d+)$/.exec(attribute);
    return found ? found[1] : null;
}

/**
 * Переключает фильтр журнала на "Аттестационный период", если выбран другой тип
 * @returns {Promise<boolean>} true, если тип удалось переключить
 */
async function switchToAttestationPeriodFilter() {
    const typeButton = document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTER_TYPE);
    if (!typeButton) return false;

    if (!document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTER_TYPE_DROPDOWN)) {
        typeButton.click();
    }

    const option = await Utils.waitUntil(() => {
        const dropdown = document.querySelector(CONFIG.SELECTORS.JOURNAL_FILTER_TYPE_DROPDOWN);
        if (!dropdown) return null;

        return [...dropdown.querySelectorAll('span')].find(
            element => element.textContent.trim() === 'Аттестационный период'
        ) || null;
    }, 2000).catch(() => null);

    if (!option) return false;

    option.click();
    return true;
}
