document.addEventListener('DOMContentLoaded', () => {
    // =========================================================
    // 0. Двуязычная локализация (RU / EN)
    // =========================================================
    const LANG_STORAGE_KEY = 'primary_oil_lang';

    const I18N = {
        ru: {
            'meta.title': 'Primary Oil L.L.C. — Индустриальные и моторные масла, спецхимия и фильтрация в Таджикистане',
            'meta.desc': 'PRIMARY OIL L.L.C. (ҶДММ «Равғанҳои Хушсифат») — импортёр и поставщик индустриальных и автомобильных смазочных материалов, спецхимии, химических присадок и фильтров в Республике Таджикистан с 2005 года.',
            'header.subtitle': 'Таджикистан · с 2005',
            'header.cta': 'Запросить счёт',
            'header.openMenu': 'Открыть меню',
            'header.closeMenu': 'Закрыть меню',
            'nav.mainAria': 'Основная навигация',
            'nav.mobileAria': 'Мобильная навигация',
            'nav.profile': 'Профиль компании',
            'nav.intendedUse': 'Intended Use',
            'nav.catalog': 'Каталог',
            'nav.calculator': 'Калькулятор тары',
            'nav.standards': 'Отрасли и стандарты',
            'nav.assortment': 'Ассортимент',
            'nav.contacts': 'Контакты',
            'mobile.profile': 'Профиль компании (Company Profile)',
            'mobile.intendedUse': 'Назначение продукции (Intended Use)',
            'mobile.catalog': 'Каталог склада',
            'mobile.calculator': 'Калькулятор вязкости и тары',
            'mobile.standards': 'Промышленные отрасли и стандарты',
            'mobile.assortment': 'Ассортиментная матрица',
            'mobile.about': 'О компании',
            'mobile.contacts': 'Склады и контакты',
            'mobile.cta': 'Запросить коммерческое предложение',

            'hero.kicker': 'ҶДММ «Равғанҳои Хушсифат» · Душанбе, ул. Дж. Расулова, 45',
            'hero.defaultTitle': 'Импорт и дистрибуция смазочных материалов и спецхимии в Таджикистане',
            'hero.defaultSubtitle': 'Местный импортёр и B2B-поставщик индустриальных и моторных масел, специальных смазочных материалов, химических присадок и фильтров. Прямые поставки от канистры до партий в бочках 200 л со склада 1 000 м² в Душанбе.',
            'hero.ctaProfile': 'Профиль компании',
            'hero.ctaCatalog': 'Открыть каталог',
            'hero.ctaCalc': 'Калькулятор партии',
            'hero.railLabel': 'Быстрый подбор по SAE / ISO',
            'hero.inStockFallback': 'В наличии',
            'hero.inStockCount': '{n} поз. в наличии',

            'calc.title': 'Калькулятор партии',
            'calc.lead': 'Быстрый расчёт стоимости по классу вязкости и формату тары.',
            'calc.viscosity': 'Вязкость',
            'calc.viscosityAria': 'Класс вязкости',
            'calc.packaging': 'Тара',
            'calc.packagingAria': 'Формат тары',
            'calc.inStock': 'На складе',
            'calc.qtyAria': 'Количество единиц тары',
            'calc.qtyMinus': 'Уменьшить количество',
            'calc.qtyPlus': 'Увеличить количество',
            'calc.addBtn': 'Добавить в заявку',
            'calc.addedBtn': 'Добавлено в заявку ✓',
            'calc.filterBtn': 'Показать в каталоге',
            'pack.1l': '1 л',
            'pack.4lRange': '4–5 л',
            'pack.20l': '20 л',
            'pack.200l': 'Бочка 200 л',

            'crm.bannerCta': 'Перейти к линейке',

            'catalog.title': 'Каталог склада в Душанбе',
            'catalog.defaultDelivery': 'Оригинальные моторные и индустриальные масла, фильтры и автохимия с доставкой по Таджикистану.',
            'catalog.catsAria': 'Категории товаров',
            'catalog.allItems': 'Все товары',
            'catalog.searchAria': 'Поиск по каталогу',
            'catalog.searchPlaceholder': 'Поиск по названию, SAE, допуску или марке авто...',
            'catalog.brandAria': 'Фильтр по бренду',
            'catalog.allBrands': 'Все бренды',
            'catalog.viscAria': 'Фильтр по вязкости',
            'catalog.allVisc': 'Любая вязкость',
            'catalog.inStockOnly': 'Только в наличии',
            'catalog.loading': 'Загрузка актуального прайса со склада...',
            'catalog.empty': 'По выбранным параметрам товары не найдены. Сбросьте фильтры или оставьте заявку на подбор ниже.',
            'catalog.offline': 'Каталог обновляется. Выберите вязкость и тару в калькуляторе выше или оставьте заявку ниже.',
            'catalog.inStockBadge': 'В наличии',
            'catalog.outStockBadge': 'Нет в наличии',
            'catalog.discount': 'Скидка',
            'catalog.selectPack': 'Выберите фасовку:',
            'catalog.addBtn': 'В заявку',
            'catalog.addedBtn': 'Добавлено ✓',

            'currency.label': 'сомони',
            'unit.pcs': 'шт.',
            'unit.liters': 'л',

            'profile.kicker': 'Корпоративный и промышленный профиль',
            'profile.title': 'Company Profile — PRIMARY OIL L.L.C.',
            'profile.lead': 'Основана в 2005 году в Республике Таджикистан. Местный импортёр и B2B-поставщик индустриальных масел, специальных смазочных материалов и химических присадок.',
            'profile.coreTitle': 'Основная деятельность и работа с промышленными предприятиями Таджикистана',
            'profile.coreP1': 'PRIMARY OIL L.L.C. (ҶДММ «Равғанҳои Хушсифат») — частная торгово-дистрибьюторская компания, основанная в 2005 году в Республике Таджикистан. Располагая собственным крытым складом площадью 1 000 м² в г. Душанбе (ул. Дж. Расулова, 45) и штатом из 18 специалистов, компания выступает местным импортёром, складским дистрибьютором и поставщиком индустриальных и автомобильных смазочных материалов, специальных смазок, химических присадок и систем фильтрации по всей территории страны.',
            'profile.coreP2': 'Ключевое направление деятельности компании — системное B2B-обеспечение промышленных предприятий Республики Таджикистан, включая горнодобывающие и обогатительные комплексы, металлургические и металлообрабатывающие производства, механические цеха, предприятия химической промышленности и стройматериалов, производственные линии, агрокомплексы и парки тяжёлой техники:',
            'profile.pillar1Title': 'Индустриальные масла (бочки 200 л и партии)',
            'profile.pillar1Text': 'Противоизносные гидравлические масла (HLP / HVLP, ISO VG 32–68), индустриальные редукторные масла (CLP 150–320), компрессорные и циркуляционные масла, а также масляные и водосмешиваемые СОЖ для металлорежущих станков, прессов, прокатных и технологических линий.',
            'profile.pillar2Title': 'Специальные смазочные материалы',
            'profile.pillar2Text': 'Высоконагруженные литиево-комплексные и молибденовые (MoS2) смазки EP-2 / EP-3, высокотемпературные полимочевинные и водостойкие составы, а также дизельные масла UHPD для карьерных самосвалов, буровых установок, дробильно-размольных комплексов и промышленных узлов трения.',
            'profile.pillar3Title': 'Химические присадки и специальная химия',
            'profile.pillar3Text': 'Промышленные пакеты присадок и функциональные компоненты для СОЖ и смазочных материалов — эмульгаторы, ингибиторы коррозии чёрных и цветных металлов, смазывающие и противозадирные / противоизносные (EP/AW) присадки в промышленной бочковой таре строго по техническим спецификациям производителей.',
            'profile.credTitle': 'Реквизиты и документы компании',
            'profile.dtLegal': 'Юридическое лицо',
            'profile.dtEst': 'Год основания',
            'profile.ddEst': '2005 · Республика Таджикистан',
            'profile.dtAddr': 'Юридический адрес и склад',
            'profile.ddAddr': 'Республика Таджикистан, г. Душанбе, ул. Дж. Расулова, 45',
            'profile.dtFacility': 'Складская инфраструктура',
            'profile.ddFacility': 'Крытый склад 1 000 м² (бочковая и канистровая тара) · 18 сотрудников · поставки по всему Таджикистану',
            'profile.dtEmail': 'Единый официальный email',
            'profile.dtPhone': 'Телефоны',
            'profile.dtDocs': 'Пакет документов компании',
            'profile.ddDocs': 'Свидетельство о государственной регистрации в Республике Таджикистан, актуальный Company Profile, официальный RFQ и подписанное письмо о конечном использовании на фирменном бланке.',
            'profile.expTitle': 'Опыт работы, портфель брендов и промышленные поставки',
            'profile.expLead': 'Непрерывно работая на рынке смазочных материалов и специальной химии Таджикистана с 2005 года, PRIMARY OIL L.L.C. сочетает дистрибуцию международных брендов с прямыми промышленными поставками.',
            'profile.expBrandLabel': 'Международные бренды смазочных материалов',
            'profile.expBrandTitle': 'Mobil 1 · Liqui Moly · Motul · North Sea Lubricants',
            'profile.expBrandText': 'Многолетний опыт коммерческих поставок оригинальных синтетических и индустриальных масел по Таджикистану наряду с продукцией ALCO Filters и маслораздаточным оборудованием RAASM и SAMOA Industrial. Точные периоды сотрудничества по каждому бренду зафиксированы в корпоративной договорной документации.',
            'profile.expMbLabel': 'Подтверждённый дилерский опыт · 2018–2023',
            'profile.expMbTitle': 'Официальный сервисный центр Mercedes-Benz (2018–2023)',
            'profile.expMbText': 'Пятилетний подтверждённый опыт поставок оригинальных масел и технических жидкостей для авторизованного сервисного центра Mercedes-Benz в Душанбе по допускам MB-Approval 229.5, 229.51 и 236.14 с прослеживаемостью партий.',
            'profile.expIndLabel': 'Промышленные потребители · с 2005 года',
            'profile.expIndTitle': 'Промпредприятия, горнодобыча и металлообработка',
            'profile.expIndText': 'Прямые поставки бочковых партий индустриальных масел, специальных смазок и химических компонентов промышленным предприятиям Таджикистана: горнорудным и обогатительным участкам, металлургическим и механическим цехам, химическим и строительным производствам.',

            'iu.kicker': 'Раскрытие информации для производителя · Italmatch Chemicals',
            'iu.title': 'Intended Use of Products — Назначение продукции POLARTECH',
            'iu.totalBadgeLabel': 'Объём закупаемой партии',
            'iu.totalBadgeVal': 'Всего — 80 бочек',
            'iu.intro': 'PRIMARY OIL L.L.C. приобретает оригинальную продукцию Italmatch Chemicals линейки POLARTECH для поставок и гражданского промышленного применения на территории Республики Таджикистан:',
            'iu.thProduct': 'Наименование продукта',
            'iu.thQty': 'Количество',
            'iu.thPurpose': 'Промышленное назначение',
            'iu.qty8121': '64 бочки',
            'iu.func8121': 'Пакет эмульгатора и ингибитора коррозии для водосмешиваемых и полусинтетических смазочно-охлаждающих жидкостей (СОЖ)',
            'iu.qty8310': '16 бочек',
            'iu.func8310': 'Специальная промышленная присадка для металлообработки и технических жидкостей согласно спецификации Italmatch Chemicals',
            'iu.totalRowLabel': 'Всего',
            'iu.qtyTotal': '80 бочек',
            'iu.totalWeightNote': 'Ориентировочно ~16 000 кг нетто (в зависимости от подтверждённого веса нетто бочки)',
            'iu.roleTitle': 'Статус PRIMARY OIL L.L.C. и фактические конечные потребители',
            'iu.roleText': 'PRIMARY OIL L.L.C. не осуществляет собственного химического синтеза и не использует данные продукты во внутренних производственных процессах. PRIMARY OIL L.L.C. выступает местным импортёром, коммерческим покупателем и поставщиком в Республике Таджикистан (приёмка и хранение заводских бочек осуществляются на складе 1 000 м² по адресу: г. Душанбе, ул. Дж. Расулова, 45), а фактическое конечное применение осуществляется промышленными потребителями — металлургическими, машиностроительными, металлообрабатывающими цехами и производственными предприятиями Таджикистана.',
            'iu.taskTitle': 'Конкретные промышленные задачи и область применения',
            'iu.taskText': 'Продукция приобретается для задач промышленной металлообработки и эксплуатации станочного оборудования на предприятиях Таджикистана: приготовления и обслуживания водосмешиваемых и полусинтетических СОЖ, стабилизации эмульсий, защиты чёрных и конструкционных металлов от коррозии и снижения износа при операциях резания, шлифования, штамповки и формования металла в строгом соответствии с техническими регламентами Italmatch Chemicals.',
            'iu.verifTitle': 'Подтверждение конечного использования и документация',
            'iu.verifText': 'На данном этапе PRIMARY OIL L.L.C. предоставляет свидетельство о государственной регистрации, обновлённый Company Profile, официальный запрос котировки (RFQ) и письменное подтверждение назначения продукции на фирменном бланке за подписью уполномоченного представителя (единый контактный адрес: lubricants.tj@gmail.com). При запросе дополнительной информации со стороны производителя перечень документов согласуется в установленном порядке. Продукция предназначена исключительно для гражданского промышленного применения в Республике Таджикистан.',

            'dossier.imgAlt': 'Терминал хранения и отгрузки смазочных материалов Primary Oil в Душанбе',
            'dossier.statFounded': 'год основания',
            'dossier.statAreaVal': '1 000 м²',
            'dossier.statArea': 'крытый склад',
            'dossier.statTeam': 'специалистов',
            'dossier.sectorsLabel': 'Отрасли промышленности Таджикистана',
            'dossier.sec1': 'Горнодобывающая промышленность',
            'dossier.sec2': 'Металлургия и металлообработка',
            'dossier.sec3': 'Химическая промышленность',
            'dossier.sec4': 'Производственные и станочные цеха',
            'dossier.sec5': 'Строительство и тяжёлые автопарки',
            'dossier.sec6': 'Агропромышленные предприятия',
            'dossier.title': 'Инфраструктура промышленных поставок и стандарты контроля',
            'dossier.lead': 'Со склада 1 000 м² в Душанбе PRIMARY OIL L.L.C. обеспечивает предприятия Таджикистана бочковыми партиями индустриальных масел, специальных смазок и химических присадок, опираясь на пятилетний опыт поставок для официального сервиса Mercedes-Benz (2018–2023, MB-Approval 229.5 / 229.51 / 236.14).',
            'dir.autoTitle': 'Коммерческие автопарки и легковой транспорт',
            'dir.autoDesc': 'Синтетические моторные масла, жидкости АКПП, антифризы G12+ и тормозные составы DOT 4 для автопарков и сервисных зон.',
            'dir.autoBtn': 'Смотреть 5W-30',
            'dir.miningTitle': 'Горнорудное, карьерное и металлургическое оборудование',
            'dir.miningDesc': 'Дизельные масла увеличенного интервала UHPD и молибденовые смазки EP-2 для самосвалов, буровых, мельниц и дробильных комплексов.',
            'dir.miningBtn': 'Смотреть 15W-40',
            'dir.indCode': 'HLP / HVLP · ISO VG 32–68 · Хим. присадки · 200 л',
            'dir.indTitle': 'Промышленные предприятия, гидравлика и химприсадки',
            'dir.indDesc': 'Поставки промышленным предприятиям и станочным цехам Таджикистана гидравлических, редукторных и компрессорных масел, компонентов СОЖ, ингибиторов коррозии, эмульгаторов и химприсадок в бочках 200 л.',
            'dir.indBtn': 'Смотреть VG 46',
            'dir.filtCode': 'ALCO Filters · Biaobang · 450 мл',
            'dir.filtTitle': 'Промышленная и автомобильная фильтрация',
            'dir.filtDesc': 'Европейские масляные, воздушные и салонные фильтры для высокопылевых условий региона и сервисные составы.',
            'dir.filtBtn': 'Открыть фильтры',

            'brands.aria': 'Портфель брендов',
            'brands.germany': 'Германия',
            'brands.france': 'Франция',
            'brands.industrial': 'Индустрия',
            'brands.netherlands': 'Нидерланды',
            'brands.filtration': 'Фильтрация',
            'brands.italy': 'Италия',
            'brands.spain': 'Испания',
            'brands.carCare': 'Автохимия',

            'tabs.heading': 'Товарные группы',
            'tabs.aria': 'Товарные сегменты',
            'tabs.motor': 'Моторные масла',
            'tabs.heavy': 'Спецтехника и карьеры',
            'tabs.transmission': 'Трансмиссионные',
            'tabs.hydraulic': 'Индустрия и гидравлика',
            'tabs.grease': 'Пластичные смазки',
            'tabs.antifreeze': 'Антифризы',
            'tabs.brake': 'Тормозные жидкости',
            'tabs.autochem': 'Спецхимия и присадки',
            'tabs.aero': 'Сервисные аэрозоли',

            'panel.motorTitle': 'Моторные масла и фильтры',
            'panel.motorSpec': 'API SP/SN · ACEA C3/A3/B4 · 1 л / 4 л / 5 л / 200 л',
            'panel.motorCard5Sub': 'Нидерланды · Wave Power',
            'panel.motorCard6Sub': 'Масляные, воздушные, салонные',
            'panel.heavyTitle': 'Коммерческий и карьерный транспорт',
            'panel.heavySpec': 'API CI-4 / CK-4 · ACEA E7/E9 · Бочки 200 л',
            'panel.heavy1Title': 'Дизельные масла UHPD',
            'panel.heavy1Sub': '15W-40, 10W-40 для HOWO, Shacman, CAT',
            'panel.heavy2Title': 'Смазки для горных машин',
            'panel.heavy2Sub': 'Молибденовые EP-2 для высоких нагрузок',
            'panel.heavy3Title': 'Трансмиссионные мостовые',
            'panel.heavy4Title': 'Оборудование RAASM / SAMOA',
            'panel.heavy4Sub': 'Насосы, катушки, счётчики раздачи',
            'panel.transTitle': 'Трансмиссионные жидкости',
            'panel.trans1Title': 'Жидкости АКПП (ATF)',
            'panel.trans2Title': 'Вариаторы и роботы',
            'panel.trans3Title': 'МКПП и дифференциалы',
            'panel.hydTitle': 'Индустриальные масла и гидравлика',
            'panel.hyd1Sub': 'Стационарные прессы и станки',
            'panel.hyd2Title': 'HVLP Всесезонные',
            'panel.hyd2Sub': 'Экскаваторы и погрузчики в горах',
            'panel.hyd3Title': 'Редукторные и компрессорные',
            'panel.hyd4Title': 'Технологические масла и СОЖ',
            'panel.hyd4Sub': 'Металлообработка и производственные линии',
            'panel.greaseTitle': 'Пластичные смазки и пасты',
            'panel.greaseSpec': 'NLGI 00 / 2 / 3 · Тубы 400 г / Вёдра 18 кг',
            'panel.grease1Title': 'Литиевые EP-2 / EP-3',
            'panel.grease1Sub': 'Ступичные подшипники и шасси',
            'panel.grease2Title': 'Молибденовые (MoS2)',
            'panel.grease2Sub': 'ШРУС, карданы и пальцы ковшей',
            'panel.grease3Title': 'Высокотемпературные',
            'panel.grease3Sub': 'Полимочевинные и комплексные до +220 °C',
            'panel.antiTitle': 'Охлаждающие жидкости',
            'panel.antiSpec': 'G11 · G12+ · G12++ · G13 · Концентрат и готовый',
            'panel.anti1Title': 'Карбоксилатные G12+ / G12++',
            'panel.anti1Sub': 'Защита алюминиевых ГБЦ и радиаторов',
            'panel.anti2Title': 'Лобридные G13',
            'panel.anti2Sub': 'Современные моторы VAG и Mercedes',
            'panel.anti3Sub': 'Для тяжёлых дизелей с мокрыми гильзами',
            'panel.brakeTitle': 'Тормозные жидкости',
            'panel.brake1Sub': 'Для систем с ABS и ESP',
            'panel.brake2Sub': 'Повышенная точка кипения для горных спусков',
            'panel.chemTitle': 'Специальная химия и промышленные присадки',
            'panel.chemSpec': 'Промышленные присадки · Компоненты СОЖ · СТО-химия · Бочки 200 л',
            'panel.chemInd1Title': 'Промышленные присадки и СОЖ',
            'panel.chemInd1Sub': 'Ингибиторы коррозии, эмульгаторы и пакеты EP/AW',
            'panel.chemInd2Title': 'Специальные технические продукты',
            'panel.chemInd2Sub': 'Поставки в бочках 200 л по спецификациям производителей',
            'panel.chem1Title': 'Очистители инжектора и DPF',
            'panel.chem1Sub': 'Восстановление распыла и регенерация',
            'panel.chem2Title': 'Промывки масляной системы',
            'panel.chem2Sub': 'Безопасная очистка перед заменой масла',
            'panel.aeroTitle': 'Сервисные аэрозоли Biaobang',
            'panel.aeroSpec': 'Баллоны 450 мл · Упаковки для СТО',
            'panel.aero1Title': 'Очистители тормозов и дросселя',
            'panel.aero1Sub': 'Быстрое испарение без остатка',
            'panel.aero2Title': 'Проникающие и силиконовые',
            'panel.aero2Sub': 'Резьбовые соединения и уплотнители',

            'about.defaultTitle': 'О компании PRIMARY OIL L.L.C.',
            'about.defaultText': 'PRIMARY OIL L.L.C. (ҶДММ «Равғанҳои Хушсифат») основана в 2005 году в Республике Таджикистан и выступает местным импортёром и поставщиком индустриальных и автомобильных смазочных материалов, специальных смазок, химических присадок и систем фильтрации. Собственный склад 1 000 м² в Душанбе обеспечивает поставки промышленным предприятиям, горнодобывающим и строительным организациям, производственным цехам, автопаркам и СТО в соответствии с техническими спецификациями производителей. В портфеле компании — Mobil 1, Liqui Moly, Motul, North Sea Lubricants и ALCO Filters.',
            'about.salesPhone': 'Телефон отдела продаж',
            'about.salesEmail': 'Электронная почта',

            'lead.specTitle': 'Спецификация к заявке',
            'lead.clear': 'Очистить',
            'lead.approxTotal': 'Итого ориентировочно: {sum} сомони',

            'form.title': 'Запрос коммерческого предложения',
            'form.intro': 'Укажите предприятие, технику, спецификацию или объём — менеджер проверит наличие и подготовит коммерческое предложение.',
            'form.nameLabel': 'Имя и фамилия *',
            'form.namePh': 'Например: Фаррух Рахимов',
            'form.companyLabel': 'Компания / промпредприятие / автопарк',
            'form.companyPh': 'Название организации',
            'form.phoneLabel': 'Телефон *',
            'form.emailLabel': 'Email',
            'form.dirLabel': 'Направление',
            'form.optIndChem': 'Индустриальные масла и химические присадки',
            'form.optMotor': 'Моторные масла',
            'form.optTrans': 'Трансмиссионные жидкости',
            'form.optHyd': 'Гидравлическое масло',
            'form.optFilters': 'Фильтры ALCO',
            'form.optAnti': 'Антифризы и тормозные жидкости',
            'form.optGrease': 'Пластичные смазки',
            'form.optMining': 'Смазочные материалы для горной техники',
            'form.optChem': 'Сервисная автохимия',
            'form.commentLabel': 'Спецификация, техника или комментарий',
            'form.commentPh': 'Например: спецификация индустриального масла или присадок в бочках 200 л, техника или допуск...',
            'form.submit': 'Отправить заявку',
            'form.submitting': 'Отправка заявки...',
            'form.consent': 'Заявка поступает напрямую дежурному менеджеру Primary Oil.',
            'form.whatsapp': 'Продублировать в WhatsApp',
            'form.success': 'Спасибо! Ваша заявка сохранена — менеджер свяжется с вами в ближайшее время.',
            'form.errorFallback': 'Связь с сервером недоступна. Нажмите кнопку ниже, чтобы отправить готовую заявку в WhatsApp:',
            'form.errorWithWa': '{msg}. Вы также можете сразу отправить готовую заявку в WhatsApp:',

            'contacts.phones': 'Телефоны',
            'contacts.emails': 'Электронная почта',
            'contacts.corpBadge': 'корпоративная почта',
            'contacts.warehouse': 'Центральный склад',
            'contacts.defaultAddr': 'г. Душанбе, ул. Дж. Расулова, 45',
            'loc.warehouse': 'Склад',
            'loc.store': 'Магазин',
            'loc.office': 'Офис продаж',
            'loc.point': 'Точка продаж',
            'loc.addrLabel': 'Адрес:',
            'loc.hoursLabel': 'Режим работы:',
            'loc.telLabel': 'Тел.:',
            'loc.openMap': 'Открыть на карте',

            'footer.desc': 'ҶДММ «Равғанҳои Хушсифат» — импортёр и поставщик индустриальных и автомобильных смазочных материалов, спецхимии и фильтрации в Республике Таджикистан с 2005 года.',
            'footer.sections': 'Разделы',
            'footer.profile': 'Профиль компании',
            'footer.intendedUse': 'Intended Use of Products',
            'footer.catalog': 'Каталог склада',
            'footer.calc': 'Калькулятор тары',
            'footer.standards': 'Отрасли и стандарты',
            'footer.assortment': 'Ассортиментная матрица',
            'footer.about': 'О компании',
            'footer.contactsLink': 'Контакты',
            'footer.contactsTitle': 'Контакты',
            'footer.copy': '© 2026 PRIMARY OIL L.L.C. Республика Таджикистан, г. Душанбе.',

            'dock.summary': 'В заявке: {qty} шт. · {sum} сомони',
            'dock.cta': 'Оформить заявку',

            'modal.closeAria': 'Закрыть',
            'modal.approvals': 'Допуски:',
            'modal.suitableFor': 'Подходит для техники и авто:',
            'modal.addBtn': 'Добавить в заявку'
        },

        en: {
            'meta.title': 'Primary Oil L.L.C. — Industrial & Automotive Lubricants, Specialty Chemicals & Filtration in Tajikistan',
            'meta.desc': 'PRIMARY OIL L.L.C. — established importer and supplier of industrial and automotive lubricants, specialty chemicals, chemical additives, and filtration in the Republic of Tajikistan since 2005.',
            'header.subtitle': 'Tajikistan · est. 2005',
            'header.cta': 'Request Quote',
            'header.openMenu': 'Open menu',
            'header.closeMenu': 'Close menu',
            'nav.mainAria': 'Primary navigation',
            'nav.mobileAria': 'Mobile navigation',
            'nav.profile': 'Company Profile',
            'nav.intendedUse': 'Intended Use',
            'nav.catalog': 'Catalog',
            'nav.calculator': 'Batch Calculator',
            'nav.standards': 'Industrial Sectors',
            'nav.assortment': 'Product Range',
            'nav.contacts': 'Contacts',
            'mobile.profile': 'Company Profile',
            'mobile.intendedUse': 'Intended Use of Products',
            'mobile.catalog': 'Warehouse Catalog',
            'mobile.calculator': 'Viscosity & Batch Calculator',
            'mobile.standards': 'Industrial Sectors & Standards',
            'mobile.assortment': 'Product Matrix',
            'mobile.about': 'About Company',
            'mobile.contacts': 'Warehouses & Contacts',
            'mobile.cta': 'Request Commercial Quote',

            'hero.kicker': 'PRIMARY OIL L.L.C. · 45 J. Rasulov St., Dushanbe',
            'hero.defaultTitle': 'Industrial & Automotive Lubricants and Specialty Chemicals in Tajikistan',
            'hero.defaultSubtitle': 'Established local importer and B2B supplier of industrial oils, specialty lubricants, chemical additives, OEM motor oils, and filtration. Direct dispatch from canisters to 200 L drums from our 1,000 m² Dushanbe warehouse.',
            'hero.ctaProfile': 'Company Profile',
            'hero.ctaCatalog': 'Browse Catalog',
            'hero.ctaCalc': 'Batch Calculator',
            'hero.railLabel': 'Quick filter by SAE / ISO',
            'hero.inStockFallback': 'In stock',
            'hero.inStockCount': '{n} items in stock',

            'calc.title': 'Batch Calculator',
            'calc.lead': 'Instant cost estimate by viscosity grade and packaging size.',
            'calc.viscosity': 'Viscosity',
            'calc.viscosityAria': 'Viscosity grade',
            'calc.packaging': 'Packaging',
            'calc.packagingAria': 'Packaging size',
            'calc.inStock': 'In stock',
            'calc.qtyAria': 'Package quantity',
            'calc.qtyMinus': 'Decrease quantity',
            'calc.qtyPlus': 'Increase quantity',
            'calc.addBtn': 'Add to quote',
            'calc.addedBtn': 'Added to quote ✓',
            'calc.filterBtn': 'View in catalog',
            'pack.1l': '1 L',
            'pack.4lRange': '4–5 L',
            'pack.20l': '20 L',
            'pack.200l': '200 L Drum',

            'crm.bannerCta': 'View product line',

            'catalog.title': 'Dushanbe Warehouse Catalog',
            'catalog.defaultDelivery': 'Same-day dispatch from our Dushanbe warehouse. Regional delivery across Tajikistan.',
            'catalog.catsAria': 'Product categories',
            'catalog.allItems': 'All products',
            'catalog.searchAria': 'Search catalog',
            'catalog.searchPlaceholder': 'Search by product name, SAE, OEM approval, or vehicle...',
            'catalog.brandAria': 'Filter by brand',
            'catalog.allBrands': 'All brands',
            'catalog.viscAria': 'Filter by viscosity',
            'catalog.allVisc': 'Any viscosity',
            'catalog.inStockOnly': 'In stock only',
            'catalog.loading': 'Loading live warehouse stock...',
            'catalog.empty': 'No products match the selected filters. Reset filters or submit a custom request below.',
            'catalog.offline': 'Catalog is refreshing. Use the batch calculator above or submit your specification below.',
            'catalog.inStockBadge': 'In stock',
            'catalog.outStockBadge': 'Out of stock',
            'catalog.discount': 'Sale',
            'catalog.selectPack': 'Select packaging:',
            'catalog.addBtn': 'Add to quote',
            'catalog.addedBtn': 'Added ✓',

            'currency.label': 'TJS',
            'unit.pcs': 'pcs',
            'unit.liters': 'L',

            'profile.kicker': 'Corporate & Industrial Presentation',
            'profile.title': 'Company Profile — PRIMARY OIL L.L.C.',
            'profile.lead': 'Established in 2005 in Dushanbe, Republic of Tajikistan. Local importer and B2B supplier of industrial oils, specialty lubricants, and chemical additives.',
            'profile.coreTitle': 'Principal Business & Industrial Supply in Tajikistan',
            'profile.coreP1': 'PRIMARY OIL L.L.C. (ҶДММ «Равғанҳои Хушсифат») is a private trading and distribution company founded in 2005 in the Republic of Tajikistan. Operating from its own 1,000 m² indoor warehouse at 45 J. Rasulov Street, Dushanbe, with a team of 18 specialists, the company acts as a local importer, stockholding distributor, and B2B supplier of industrial lubricants, specialty lubricants, chemical additives, automotive oils, and filtration systems across Tajikistan.',
            'profile.coreP2': 'A central pillar of the company’s operations is long-term B2B supply to industrial enterprises across the Republic of Tajikistan — including mining and mineral-processing plants, metallurgical and metalworking facilities, machining workshops, chemical and building-material producers, manufacturing lines, agricultural enterprises, and heavy construction fleets:',
            'profile.pillar1Title': 'Industrial Oils (200 L Drums & Bulk)',
            'profile.pillar1Text': 'Anti-wear hydraulic oils (HLP / HVLP, ISO VG 32–68), industrial gear oils (CLP 150–320), screw and reciprocating compressor oils, circulating oils, and neat or water-mix metalworking fluids for machine tools, hydraulic presses, rolling and processing lines.',
            'profile.pillar2Title': 'Specialty Lubricants & Greases',
            'profile.pillar2Text': 'Heavy-load lithium-complex and molybdenum disulfide (MoS2) EP-2 / EP-3 greases, high-temperature polyurea formulations, water-resistant greases, and extended-drain UHPD lubricants engineered for quarry dump trucks, drilling rigs, crushers, kilns, and heavily loaded industrial bearings.',
            'profile.pillar3Title': 'Chemical Additives & Specialty Chemicals',
            'profile.pillar3Text': 'Industrial additive packages and functional components for metalworking fluids and lubricants — including emulsifiers, ferrous and multi-metal corrosion inhibitors, lubricity agents, and extreme-pressure / anti-wear (EP/AW) packages supplied in industrial drums strictly per manufacturer specifications.',
            'profile.credTitle': 'Company Credentials & Documents',
            'profile.dtLegal': 'Legal entity',
            'profile.dtEst': 'Year established',
            'profile.ddEst': '2005 · Republic of Tajikistan',
            'profile.dtAddr': 'Registered & warehouse address',
            'profile.ddAddr': '45 J. Rasulov Street, Dushanbe, Republic of Tajikistan',
            'profile.dtFacility': 'Storage infrastructure',
            'profile.ddFacility': '1,000 m² indoor drum & canister warehouse · 18 staff · nationwide delivery',
            'profile.dtEmail': 'Unified official email',
            'profile.dtPhone': 'Telephone',
            'profile.dtDocs': 'Corporate & compliance package',
            'profile.ddDocs': 'State Registration Certificate of the Republic of Tajikistan, updated Company Profile, official RFQ, and signed End-Use Statement on company letterhead.',
            'profile.expTitle': 'Track Record, Brand Portfolio & Industrial Experience',
            'profile.expLead': 'Operating continuously in the Tajik lubricant and specialty chemical market since 2005, PRIMARY OIL L.L.C. combines international brand distribution with technical B2B supply to industrial operators.',
            'profile.expBrandLabel': 'International Lubricant Brands',
            'profile.expBrandTitle': 'Mobil 1 · Liqui Moly · Motul · North Sea Lubricants',
            'profile.expBrandText': 'Sustained commercial supply of original synthetic and mineral lubricants, hydraulic and gear oils across Tajikistan alongside ALCO Filters, RAASM, and SAMOA Industrial lubrication equipment. Exact supply periods per brand are maintained in corporate supply records and confirmed in official partner documentation.',
            'profile.expMbLabel': 'Verified OEM Service Supply · 2018–2023',
            'profile.expMbTitle': 'Official Mercedes-Benz Service Center (2018–2023)',
            'profile.expMbText': 'Five-year documented track record supplying genuine lubricants and technical fluids to the authorized Mercedes-Benz service center in Dushanbe under MB-Approval 229.5, 229.51, and 236.14, with strict batch traceability and incoming quality control.',
            'profile.expIndLabel': 'B2B Industrial Customers · Since 2005',
            'profile.expIndTitle': 'Industrial Plants, Mining & Metalworking',
            'profile.expIndText': 'Direct drum-lot and specification-matched deliveries to industrial enterprises in Tajikistan across mining and ore-processing projects, metallurgical and metalworking plants, chemical and construction-material facilities, manufacturing workshops, and heavy commercial fleets.',

            'iu.kicker': 'Manufacturer Compliance & End-Use Disclosure · Italmatch Chemicals',
            'iu.title': 'Intended Use of Products',
            'iu.totalBadgeLabel': 'Planned Drum Allocation',
            'iu.totalBadgeVal': '80 Drums Total',
            'iu.intro': 'PRIMARY OIL L.L.C. intends to purchase the following original Italmatch Chemicals POLARTECH products for supply and civil industrial application within the Republic of Tajikistan:',
            'iu.thProduct': 'Product Grade',
            'iu.thQty': 'Quantity',
            'iu.thPurpose': 'Industrial Function',
            'iu.qty8121': '64 drums',
            'iu.func8121': 'Emulsifier & corrosion-inhibitor additive package for water-mix / semi-synthetic metalworking fluids',
            'iu.qty8310': '16 drums',
            'iu.func8310': 'Specialty industrial metalworking & lubricant additive per Italmatch technical specification',
            'iu.totalRowLabel': 'Total',
            'iu.qtyTotal': '80 drums',
            'iu.totalWeightNote': 'Approx. 16,000 kg (subject to confirmed drum net weight)',
            'iu.roleTitle': 'Role of PRIMARY OIL L.L.C. & Actual End Consumers',
            'iu.roleText': 'PRIMARY OIL L.L.C. does not operate internal chemical synthesis or consume these additives in own manufacturing processes. PRIMARY OIL L.L.C. acts strictly as the local importer of record, commercial purchaser, and B2B supplier in the Republic of Tajikistan (receiving and storing sealed drums at its 1,000 m² warehouse at 45 J. Rasulov Street, Dushanbe). Actual end use is carried out by industrial consumers — metallurgical plants, mechanical and machining workshops, and industrial manufacturing enterprises in the Republic of Tajikistan.',
            'iu.taskTitle': 'Specific Industrial Tasks & Area of Application',
            'iu.taskText': 'The products are acquired for civil industrial metalworking and technical fluid applications across industrial enterprises in Tajikistan: preparation and maintenance of water-mix and semi-synthetic metalworking fluids (MWF), emulsion stabilization, multi-metal and ferrous corrosion protection, and boundary lubrication on metal-cutting, grinding, stamping, and forming equipment, strictly in accordance with Italmatch Chemicals technical data sheets and recommended uses.',
            'iu.verifTitle': 'End-Use Verification & Official Documentation',
            'iu.verifText': 'At this stage, PRIMARY OIL L.L.C. provides its State Registration Certificate, updated Company Profile, official RFQ, and a signed written End-Use Statement on company letterhead executed by an authorized representative (contact email: lubricants.tj@gmail.com). Should the manufacturer request supplementary end-user verification, additional documentation will be coordinated as required. Goods are strictly for civil industrial use inside the Republic of Tajikistan.',

            'dossier.imgAlt': 'Primary Oil lubricant storage and dispatch warehouse in Dushanbe',
            'dossier.statFounded': 'established',
            'dossier.statAreaVal': '1,000 m²',
            'dossier.statArea': 'indoor warehouse',
            'dossier.statTeam': 'specialists',
            'dossier.sectorsLabel': 'Industrial Sectors Served in Tajikistan',
            'dossier.sec1': 'Mining & Mineral Processing',
            'dossier.sec2': 'Metallurgy & Metalworking',
            'dossier.sec3': 'Chemical & Process Industry',
            'dossier.sec4': 'Manufacturing & Machine Shops',
            'dossier.sec5': 'Construction & Heavy Fleets',
            'dossier.sec6': 'Agricultural Complexes',
            'dossier.title': 'Industrial Supply Infrastructure & Technical Standards',
            'dossier.lead': 'From our 1,000 m² indoor warehouse in Dushanbe, PRIMARY OIL L.L.C. supplies drum-lot industrial oils, specialty greases, and chemical additives to industrial enterprises across Tajikistan, backed by five years of official Mercedes-Benz service supply (2018–2023, MB-Approval 229.5 / 229.51 / 236.14).',
            'dir.autoTitle': 'Commercial Fleets & Passenger Vehicles',
            'dir.autoDesc': 'Synthetic OEM motor oils, automatic transmission fluids, G12+ coolants, and DOT 4 brake fluids for corporate fleets and service centers.',
            'dir.autoBtn': 'View 5W-30',
            'dir.miningTitle': 'Mining, Quarry & Metallurgical Equipment',
            'dir.miningDesc': 'Extended-drain UHPD diesel oils and heavy-load molybdenum EP-2 greases for quarry dump trucks, drilling rigs, mills, and crushing complexes.',
            'dir.miningBtn': 'View 15W-40',
            'dir.indCode': 'HLP / HVLP · ISO VG 32–68 · Specialty Additives · 200 L',
            'dir.indTitle': 'Industrial Enterprises, Hydraulics & Chemical Additives',
            'dir.indDesc': 'Supplying industrial plants and machining workshops in Tajikistan with hydraulic, gear, and compressor oils, metalworking fluid components, corrosion inhibitors, emulsifiers, and specialty chemical additives in 200 L drums.',
            'dir.indBtn': 'View VG 46',
            'dir.filtCode': 'ALCO Filters · Biaobang · 450 ml',
            'dir.filtTitle': 'Industrial & Automotive Filtration',
            'dir.filtDesc': 'European oil, air, and cabin filtration engineered for high-dust mountain conditions, alongside workshop maintenance sprays.',
            'dir.filtBtn': 'Browse filters',

            'brands.aria': 'Brand portfolio',
            'brands.germany': 'Germany',
            'brands.france': 'France',
            'brands.industrial': 'Industrial',
            'brands.netherlands': 'Netherlands',
            'brands.filtration': 'Filtration',
            'brands.italy': 'Italy',
            'brands.spain': 'Spain',
            'brands.carCare': 'Car Care',

            'tabs.heading': 'Product Groups',
            'tabs.aria': 'Product segments',
            'tabs.motor': 'Engine Oils',
            'tabs.heavy': 'Mining & Heavy-Duty',
            'tabs.transmission': 'Transmission Fluids',
            'tabs.hydraulic': 'Industrial & Hydraulics',
            'tabs.grease': 'Greases & Pastes',
            'tabs.antifreeze': 'Coolants & Antifreeze',
            'tabs.brake': 'Brake Fluids',
            'tabs.autochem': 'Specialty Chemicals & Additives',
            'tabs.aero': 'Service Aerosols',

            'panel.motorTitle': 'Engine Oils & Filters',
            'panel.motorSpec': 'API SP/SN · ACEA C3/A3/B4 · 1 L / 4 L / 5 L / 200 L',
            'panel.motorCard5Sub': 'Netherlands · Wave Power',
            'panel.motorCard6Sub': 'Oil, air & cabin filtration',
            'panel.heavyTitle': 'Commercial & Quarry Fleets',
            'panel.heavySpec': 'API CI-4 / CK-4 · ACEA E7/E9 · 200 L Drums',
            'panel.heavy1Title': 'UHPD Diesel Oils',
            'panel.heavy1Sub': '15W-40, 10W-40 for HOWO, Shacman, CAT',
            'panel.heavy2Title': 'Mining Equipment Greases',
            'panel.heavy2Sub': 'Heavy-load molybdenum EP-2 greases',
            'panel.heavy3Title': 'Axle & Gear Oils',
            'panel.heavy4Title': 'RAASM / SAMOA Equipment',
            'panel.heavy4Sub': 'Pumps, hose reels & digital meters',
            'panel.transTitle': 'Transmission Fluids',
            'panel.trans1Title': 'Automatic Transmission (ATF)',
            'panel.trans2Title': 'CVT & Dual-Clutch (DSG)',
            'panel.trans3Title': 'Manual Gear & Differentials',
            'panel.hydTitle': 'Industrial Lubricants & Hydraulics',
            'panel.hyd1Sub': 'Stationary presses & machine tools',
            'panel.hyd2Title': 'All-Season HVLP',
            'panel.hyd2Sub': 'Excavators & loaders in mountain climates',
            'panel.hyd3Title': 'Industrial Gear & Compressor',
            'panel.hyd4Title': 'Metalworking & Process Oils',
            'panel.hyd4Sub': 'Machining workshops & industrial production lines',
            'panel.greaseTitle': 'Lubricating Greases & Pastes',
            'panel.greaseSpec': 'NLGI 00 / 2 / 3 · 400 g Cartridges / 18 kg Pails',
            'panel.grease1Title': 'Lithium Complex EP-2 / EP-3',
            'panel.grease1Sub': 'Wheel bearings & chassis points',
            'panel.grease2Title': 'Molybdenum (MoS2)',
            'panel.grease2Sub': 'CV joints, driveshafts & bucket pins',
            'panel.grease3Title': 'High-Temperature Greases',
            'panel.grease3Sub': 'Polyurea & complex formulas up to +220 °C',
            'panel.antiTitle': 'Coolants & Antifreeze',
            'panel.antiSpec': 'G11 · G12+ · G12++ · G13 · Concentrate & Ready-Mix',
            'panel.anti1Title': 'OAT Carboxylate G12+ / G12++',
            'panel.anti1Sub': 'Protection for aluminum heads & radiators',
            'panel.anti2Title': 'Lobrid G13',
            'panel.anti2Sub': 'Modern VAG & Mercedes-Benz engines',
            'panel.anti3Sub': 'For heavy-duty wet-liner diesel engines',
            'panel.brakeTitle': 'Brake Fluids',
            'panel.brake1Sub': 'For ABS & ESP braking systems',
            'panel.brake2Sub': 'High boiling point for mountain descents',
            'panel.chemTitle': 'Specialty Chemicals & Industrial Additives',
            'panel.chemSpec': 'Industrial Additives · Metalworking · Service Chemistry · 200 L Drums',
            'panel.chemInd1Title': 'Industrial & Metalworking Additives',
            'panel.chemInd1Sub': 'Corrosion inhibitors, emulsifiers & EP/AW packages',
            'panel.chemInd2Title': 'Specialty Technical Products',
            'panel.chemInd2Sub': 'Drum-lot industrial supply per manufacturer specs',
            'panel.chem1Title': 'Injector & DPF Cleaners',
            'panel.chem1Sub': 'Spray restoration & filter regeneration',
            'panel.chem2Title': 'Engine Oil System Flushes',
            'panel.chem2Sub': 'Safe pre-change deposit removal',
            'panel.aeroTitle': 'Biaobang Service Aerosols',
            'panel.aeroSpec': '450 ml Cans · Workshop Case Packs',
            'panel.aero1Title': 'Brake & Throttle Cleaners',
            'panel.aero1Sub': 'Rapid residue-free evaporation',
            'panel.aero2Title': 'Penetrating & Silicone Sprays',
            'panel.aero2Sub': 'Threaded fasteners & rubber seals',

            'about.defaultTitle': 'About PRIMARY OIL L.L.C.',
            'about.defaultText': 'Founded in 2005 in the Republic of Tajikistan, PRIMARY OIL L.L.C. (ҶДММ «Равғанҳои Хушсифат») is an established local importer and B2B supplier of industrial lubricants, specialty chemicals, chemical additives, automotive oils, and filtration products. Operating a 1,000 m² indoor warehouse in Dushanbe, the company supplies industrial enterprises, mining and quarry operations, manufacturing workshops, commercial fleets, and service centers across Tajikistan in accordance with manufacturer technical specifications. Our portfolio includes Mobil 1, Liqui Moly, Motul, North Sea Lubricants, and ALCO Filters.',
            'about.salesPhone': 'Sales department phone',
            'about.salesEmail': 'Email address',

            'lead.specTitle': 'Quote specification',
            'lead.clear': 'Clear',
            'lead.approxTotal': 'Estimated total: {sum} TJS',

            'form.title': 'Request a Commercial Quote',
            'form.intro': 'Specify your enterprise, equipment, technical specification, or volume — our specialist will confirm availability and prepare a quote.',
            'form.nameLabel': 'Full name *',
            'form.namePh': 'e.g. Farrukh Rakhimov',
            'form.companyLabel': 'Company / Industrial Enterprise / Fleet',
            'form.companyPh': 'Organization name',
            'form.phoneLabel': 'Phone number *',
            'form.emailLabel': 'Email',
            'form.dirLabel': 'Product line',
            'form.optIndChem': 'Industrial lubricants & chemical additives',
            'form.optMotor': 'Engine oils',
            'form.optTrans': 'Transmission fluids',
            'form.optHyd': 'Hydraulic oils',
            'form.optFilters': 'ALCO Filters',
            'form.optAnti': 'Coolants & brake fluids',
            'form.optGrease': 'Lubricating greases',
            'form.optMining': 'Mining & quarry lubricants',
            'form.optChem': 'Service car care',
            'form.commentLabel': 'Equipment, technical specification, or note',
            'form.commentPh': 'e.g. Industrial oil / chemical additive specification, 200 L drums, or fleet requirements...',
            'form.submit': 'Send Request',
            'form.submitting': 'Sending request...',
            'form.consent': 'Sent directly to the Primary Oil sales desk.',
            'form.whatsapp': 'Send copy via WhatsApp',
            'form.success': 'Thank you! Your request has been saved — our manager will contact you shortly.',
            'form.errorFallback': 'Server is unreachable. Click below to send your prepared quote directly via WhatsApp:',
            'form.errorWithWa': '{msg}. You can also send your prepared quote via WhatsApp:',

            'contacts.phones': 'Phones',
            'contacts.emails': 'Email',
            'contacts.corpBadge': 'corporate email',
            'contacts.warehouse': 'Central Warehouse',
            'contacts.defaultAddr': '45 J. Rasulov St., Dushanbe',
            'loc.warehouse': 'Warehouse',
            'loc.store': 'Retail Store',
            'loc.office': 'Sales Office',
            'loc.point': 'Branch',
            'loc.addrLabel': 'Address:',
            'loc.hoursLabel': 'Hours:',
            'loc.telLabel': 'Tel:',
            'loc.openMap': 'Open in Maps',

            'footer.desc': 'PRIMARY OIL L.L.C. — established importer and supplier of industrial & automotive lubricants, specialty chemicals, and filtration in the Republic of Tajikistan since 2005.',
            'footer.sections': 'Sections',
            'footer.profile': 'Company Profile',
            'footer.intendedUse': 'Intended Use of Products',
            'footer.catalog': 'Warehouse Catalog',
            'footer.calc': 'Batch Calculator',
            'footer.standards': 'Industrial Sectors',
            'footer.assortment': 'Product Matrix',
            'footer.about': 'About Company',
            'footer.contactsLink': 'Contacts',
            'footer.contactsTitle': 'Contacts',
            'footer.copy': '© 2026 PRIMARY OIL L.L.C. Dushanbe, Republic of Tajikistan.',

            'dock.summary': 'In quote: {qty} pcs · {sum} TJS',
            'dock.cta': 'Request quote',

            'modal.closeAria': 'Close',
            'modal.approvals': 'Approvals:',
            'modal.suitableFor': 'Suitable for vehicles & equipment:',
            'modal.addBtn': 'Add to quote'
        }
    };

    const CATEGORY_EN = {
        oils: 'Oils',
        filters: 'Filters',
        autochemistry: 'Car Care'
    };

    const PRODUCT_EN = {
        'north-sea-wave-power-sm-5w-30': {
            description:
                'Fully synthetic Dutch passenger car motor oil for modern turbocharged petrol and diesel engines. Reliable protection in hot climates and mountain driving.',
            suitableFor: ['Toyota', 'Hyundai', 'Kia', 'Mercedes-Benz', 'Volkswagen']
        },
        'north-sea-wave-power-sl-10w-40': {
            description:
                'Dependable semi-synthetic motor oil for passenger cars and high-mileage light commercial vehicles. Maintains oil pressure and engine cleanliness.',
            suitableFor: ['Opel', 'Daewoo', 'Lada / VAZ', 'Mercedes-Benz', 'Light Commercial Vehicles']
        },
        'north-sea-tidal-power-uhpd-15w-40': {
            description:
                'Heavy-duty UHPD diesel engine oil for dump trucks, quarry fleets, and construction machinery operating under severe dust and steep gradients.',
            suitableFor: ['HOWO / Shacman Trucks', 'Volvo Trucks', 'MAN', 'Excavators & Heavy Equipment']
        },
        'liqui-moly-optimal-synth-5w-40': {
            description:
                'German HC-synthetic all-season motor oil delivering fast cold starts in winter and stable lubrication film above +40 °C.',
            suitableFor: ['BMW', 'Mercedes-Benz', 'Audi', 'Toyota', 'Lexus']
        },
        'mobil-1-advanced-fuel-economy-0w-20': {
            description:
                'Fuel-saving full synthetic motor oil engineered for hybrid vehicles and modern Japanese and Korean petrol engines.',
            suitableFor: ['Toyota Hybrid (Prius, Camry)', 'Lexus Hybrid', 'Honda', 'Hyundai / Kia GDI']
        },
        'motul-8100-x-cess-gen2-5w-40': {
            description:
                '100% synthetic high-performance motor oil designed for modern high-output petrol and diesel engines.',
            suitableFor: ['BMW', 'Porsche', 'Mercedes-Benz AMG', 'Subaru']
        },
        'north-sea-atf-power-dexron-vi': {
            description:
                'Premium synthetic automatic transmission fluid for 6- to 8-speed automatic gearboxes. Smooth, shudder-free shifting.',
            suitableFor: ['Toyota / Lexus AT', 'Hyundai / Kia AT', 'Chevrolet', 'Mercedes-Benz']
        },
        'north-sea-hydra-power-hlp-46': {
            description:
                'Industrial anti-wear hydraulic oil for construction, quarry machinery, and stationary factory hydraulic presses.',
            suitableFor: ['Excavators', 'Wheel Loaders', 'Industrial Presses & Machine Tools']
        },
        'alco-oil-filter-sp-989': {
            name: 'ALCO Oil Filter SP-989 (Toyota / Lexus)',
            description:
                'Genuine European spin-on oil filter with anti-drainback valve and reinforced pleat media for clean engine protection.',
            suitableFor: ['Toyota Camry', 'Toyota Land Cruiser Prado', 'Toyota Hilux', 'Lexus RX / GX']
        },
        'alco-air-filter-md-8268': {
            name: 'ALCO Engine Air Filter MD-8268 (Hyundai / Kia)',
            description:
                'High-efficiency engine air filter capturing up to 99.8% of fine road and mountain dust.',
            suitableFor: ['Hyundai Tucson / ix35', 'Hyundai Sonata', 'Kia Sportage']
        },
        'biaobang-carb-throttle-cleaner': {
            name: 'Biaobang Carb & Throttle Body Cleaner',
            description:
                'Fast-acting aerosol cleaner removing carbon, varnish, and oil deposits from throttle bodies, idle valves, and carburetors.',
            suitableFor: ['Passenger Cars', 'Workshops & Service Bays']
        },
        'biaobang-tire-foam-cleaner': {
            name: 'Biaobang Active Tire Foam & Shine',
            description:
                'Active foam that cleans and restores deep black finish on tire sidewalls while protecting rubber against UV cracking.',
            suitableFor: ['Passenger & SUV Tires', 'Car Washes & Detailing']
        }
    };

    const COUNTRY_EN = {
        Нидерланды: 'Netherlands',
        Германия: 'Germany',
        Франция: 'France',
        США: 'USA',
        Италия: 'Italy',
        Испания: 'Spain',
        Китай: 'China',
        Европа: 'Europe'
    };

    const detectInitialLang = () => {
        const urlLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
        if (urlLang === 'en' || urlLang === 'ru') return urlLang;
        try {
            const saved = localStorage.getItem(LANG_STORAGE_KEY);
            if (saved === 'en' || saved === 'ru') return saved;
        } catch {
            // ignore storage errors
        }
        return 'en';
    };

    let currentLang = detectInitialLang();

    const t = (key, vars = {}) => {
        const dict = I18N[currentLang] || I18N.ru;
        let str = dict[key] ?? I18N.ru[key] ?? key;
        Object.entries(vars).forEach(([k, v]) => {
            str = str.replace(`{${k}}`, String(v));
        });
        return str;
    };

    const formatVolume = (vol) => {
        const raw = String(vol ?? '').trim();
        if (currentLang === 'ru') return raw;
        return raw
            .replace(/Бочка\s*200\s*л/gi, '200 L Drum')
            .replace(/(\d+(?:[.,–-]\d+)?)\s*мл(?![а-яё])/gi, '$1 ml')
            .replace(/(\d+(?:[.,–-]\d+)?)\s*л(?![а-яё])/gi, '$1 L')
            .replace(/(\d+)\s*шт\.?/gi, '$1 pc');
    };

    const localizeProduct = (product) => {
        if (!product || currentLang === 'ru') return product;
        const over = PRODUCT_EN[product.slug];
        if (!over) return product;
        return {
            ...product,
            name: over.name || product.name,
            description: over.description || product.description,
            suitableFor: over.suitableFor || product.suitableFor
        };
    };

    const localizeCountry = (country) => {
        if (!country || currentLang === 'ru') return country || '';
        return COUNTRY_EN[country] || country;
    };

    // =========================================================
    // 1. Навигация, мобильное меню и вкладки сегментов
    // =========================================================
    const header = document.getElementById('header');

    window.addEventListener(
        'scroll',
        () => {
            if (!header) return;
            header.classList.toggle('scrolled', window.scrollY > 40);
        },
        { passive: true }
    );

    const burgerBtn = document.getElementById('burger-menu');
    const closeBtn = document.getElementById('close-menu');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

    burgerBtn?.addEventListener('click', () => {
        mobileMenu?.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    const closeMenu = () => {
        mobileMenu?.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtn?.addEventListener('click', closeMenu);
    mobileLinks.forEach((link) => link.addEventListener('click', closeMenu));

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            tabBtns.forEach((b) => b.classList.remove('active'));
            tabPanels.forEach((p) => p.classList.remove('active'));
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-tab');
            document.getElementById(targetId)?.classList.add('active');
        });
    });

    // =========================================================
    // 2. Интеграция лендинга с CRM, почтовые метки и утилиты
    // =========================================================
    const detectApiBase = () => {
        if (window.PRIMARY_OIL_API_URL) {
            return window.PRIMARY_OIL_API_URL.replace(/\/+$/, '');
        }
        const metaUrl = document.querySelector('meta[name="crm-api-base"]')?.getAttribute('content')?.trim();
        const productionUrl = document.querySelector('meta[name="crm-api-production"]')?.getAttribute('content')?.trim();
        const isLocalPage =
            window.location.protocol === 'file:' ||
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1';

        if (!isLocalPage) {
            const host = window.location.hostname;
            if (host === 'primary-oil.com' || host === 'www.primary-oil.com' || host === 'api.primary-oil.com') {
                return window.location.origin;
            }
            return (productionUrl || 'https://primary-oil.com').replace(/\/+$/, '');
        }
        return (metaUrl || 'http://localhost:3000').replace(/\/+$/, '');
    };

    const API_BASE = detectApiBase();

    const escapeHtml = (val) =>
        String(val ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    const safeHref = (rawUrl, fallback = '#') => {
        if (!rawUrl) return fallback;
        const trimmed = String(rawUrl).trim();
        if (
            trimmed.startsWith('#') ||
            trimmed.startsWith('/') ||
            /^https?:\/\//i.test(trimmed) ||
            /^tel:/i.test(trimmed) ||
            /^mailto:/i.test(trimmed)
        ) {
            return trimmed;
        }
        return fallback;
    };

    const renderContactEmail = (value) => {
        const text = String(value ?? '').trim();
        const email = text.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0] || '';
        if (!email) return `<span>${escapeHtml(text)}</span>`;
        const link = `<a href="${escapeHtml(safeHref(`mailto:${email}`))}">${escapeHtml(email)}</a>`;
        const writtenLabel = text.replace(email, '').replace(/\s+/g, ' ').trim();
        return writtenLabel
            ? `<span class="corp-mail-row"><span class="corp-mail-badge">${escapeHtml(writtenLabel)}</span> ${link}</span>`
            : link;
    };

    const resolveMediaUrl = (url) => {
        if (!url) return 'assets/logoil.webp';
        if (/^https?:\/\//i.test(url)) return url;
        return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    let crmWhatsappNumber = '992918613500';
    let siteContentCache = null;
    let catalogFiltersCache = null;
    let catalogItemsCache = [];
    let catalogLoadedOk = false;
    let activeCategorySlug = '';
    let openModalProductId = null;

    const STORAGE_KEY = 'primary_oil_selected_lead_items';
    let selectedLeadItems = [];
    try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) selectedLeadItems = JSON.parse(saved) || [];
    } catch {
        selectedLeadItems = [];
    }

    const persistSelectedItems = (animateDock = false) => {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selectedLeadItems));
        } catch {
            // ignore storage errors
        }
        renderSelectedLeadItems(animateDock);
    };

    // =========================================================
    // 2.0. Интерактивный калькулятор партии
    // =========================================================
    const CONFIG_PROFILES = {
        '0W-20': {
            brand: { ru: 'Mobil 1 · США', en: 'Mobil 1 · USA' },
            name: 'Mobil 1 Advanced Fuel Economy 0W-20',
            specs: 'API SP · ILSAC GF-6A · GM dexos1 Gen 3',
            hint: {
                ru: 'Энергосберегающая синтетика для современных ДВС и гибридов',
                en: 'Fuel-economy full synthetic for hybrids & modern engines'
            },
            prices: { '1l': 145, '4l': 540, '20l': 2560, '200l': 23900 }
        },
        '5W-30': {
            brand: { ru: 'North Sea Lubricants · Нидерланды', en: 'North Sea Lubricants · Netherlands' },
            name: 'Wave Power SM 5W-30',
            specs: 'API SP/SN · ACEA C3 · MB 229.51 · VW 504/507',
            hint: {
                ru: 'Всесезонная синтетика для легковых и коммерческих авто',
                en: 'All-season synthetic for passenger & light commercial vehicles'
            },
            prices: { '1l': 95, '4l': 340, '20l': 1620, '200l': 15200 }
        },
        '5W-40': {
            brand: { ru: 'Liqui Moly / Motul · Европа', en: 'Liqui Moly / Motul · Europe' },
            name: 'Optimal Synth 5W-40 / 8100 X-cess 5W-40',
            specs: 'API SN/CF · ACEA A3/B4 · MB-Approval 229.5 · BMW LL-01',
            hint: {
                ru: 'Усиленная плёнка для жары и горного рельефа',
                en: 'High-temperature film strength for summer heat & mountains'
            },
            prices: { '1l': 125, '4l': 460, '20l': 2180, '200l': 20400 }
        },
        '10W-40': {
            brand: { ru: 'North Sea Lubricants · Нидерланды', en: 'North Sea Lubricants · Netherlands' },
            name: 'Wave Power SL 10W-40',
            specs: 'API SL/CF · ACEA A3/B4 · MB 229.1',
            hint: {
                ru: 'Полусинтетика для сервисных парков и авто с пробегом',
                en: 'Reliable semi-synthetic for service fleets & high-mileage engines'
            },
            prices: { '1l': 78, '4l': 285, '20l': 1340, '200l': 12600 }
        },
        '15W-40': {
            brand: { ru: 'North Sea Lubricants · Нидерланды', en: 'North Sea Lubricants · Netherlands' },
            name: 'Tidal Power UHPD 15W-40',
            specs: 'API CI-4/SL · ACEA E7 · Volvo VDS-3 · Cummins CES 20078',
            hint: {
                ru: 'Тяжёлый дизельный класс для самосвалов, тягачей и спецтехники',
                en: 'Heavy-duty UHPD diesel grade for dump trucks & tractors'
            },
            prices: { '1l': 82, '4l': 310, '20l': 1420, '200l': 13400 }
        },
        'ATF Dexron VI': {
            brand: { ru: 'North Sea Lubricants · Нидерланды', en: 'North Sea Lubricants · Netherlands' },
            name: 'ATF Power Dexron VI',
            specs: 'GM Dexron VI · Ford Mercon LV · MB 236.14 · Toyota WS',
            hint: {
                ru: 'Полносинтетическая жидкость для 6–9 ступенчатых АКПП',
                en: 'Full synthetic fluid for 6- to 9-speed automatic transmissions'
            },
            prices: { '1l': 110, '4l': 410, '20l': 1920, '200l': 18100 }
        },
        'ISO VG 46': {
            brand: { ru: 'North Sea Lubricants · Нидерланды', en: 'North Sea Lubricants · Netherlands' },
            name: 'Hydra Power HLP 46',
            specs: 'DIN 51524 Part 2 (HLP) · ISO 11158 HM · Bosch Rexroth',
            hint: {
                ru: 'Противоизносное гидравлическое масло для экскаваторов и прессов',
                en: 'Anti-wear hydraulic oil for excavators & industrial presses'
            },
            prices: { '1l': 68, '4l': 250, '20l': 1180, '200l': 10900 }
        }
    };

    const PACK_META = {
        '1l': {
            label: { ru: '1 л', en: '1 L' },
            hint: { ru: 'Доливка и индивидуальное ТО', en: 'Top-up & single service' },
            liters: 1
        },
        '4l': {
            label: { ru: '4 л', en: '4 L' },
            hint: { ru: 'Для регламентного ТО', en: 'Standard oil change' },
            liters: 4
        },
        '20l': {
            label: { ru: '20 л', en: '20 L' },
            hint: { ru: 'Для СТО, грузовиков и гидросистем', en: 'Workshops, trucks & hydraulics' },
            liters: 20
        },
        '200l': {
            label: { ru: 'Бочка 200 л', en: '200 L Drum' },
            hint: { ru: 'Оптовая цена за литр для автопарков', en: 'Best per-liter rate for fleets & quarries' },
            liters: 200
        }
    };

    let cfgState = {
        visc: '5W-30',
        pack: '4l',
        qty: 1
    };

    const updateSegGlider = (track) => {
        if (!track) return;
        const glider = track.querySelector('.seg-glider');
        const activeBtn = track.querySelector('.seg-btn.active');
        if (!glider || !activeBtn) return;

        const buttons = Array.from(track.querySelectorAll('.seg-btn'));
        const firstTop = buttons[0]?.offsetTop ?? 0;
        const multiRow = buttons.some((b) => Math.abs(b.offsetTop - firstTop) > 8);

        if (multiRow) {
            track.classList.remove('glider-ready');
            glider.style.opacity = '0';
            return;
        }

        track.classList.add('glider-ready');
        glider.style.width = `${activeBtn.offsetWidth}px`;
        glider.style.height = `${activeBtn.offsetHeight}px`;
        glider.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
        glider.style.opacity = '1';
    };

    const findCatalogMatchForConfig = (visc, packKey) => {
        if (!catalogItemsCache.length) return null;
        const normalizedVisc = visc.toLowerCase();
        const product = catalogItemsCache.find((item) => {
            const itemVisc = (item.viscosity || '').toLowerCase();
            if (itemVisc === normalizedVisc) return true;
            const hay = `${item.name || ''} ${item.specifications?.approvals || ''}`.toLowerCase();
            return hay.includes(normalizedVisc) || (visc === 'ISO VG 46' && hay.includes('hlp'));
        });
        if (!product) return null;

        const variants = product.variants || [];
        const matchVariant = variants.find((v) => {
            const vol = String(v.volume || '').toLowerCase();
            if (packKey === '200l') return vol.includes('200');
            if (packKey === '20l') return /\b20\b/.test(vol);
            if (packKey === '4l') return /\b[45]\b/.test(vol);
            if (packKey === '1l') return /\b1\b/.test(vol);
            return false;
        });

        return { product, variant: matchVariant || null };
    };

    const renderConfigurator = () => {
        const profile = CONFIG_PROFILES[cfgState.visc] || CONFIG_PROFILES['5W-30'];
        const packMeta = PACK_META[cfgState.pack] || PACK_META['4l'];
        const liveMatch = findCatalogMatchForConfig(cfgState.visc, cfgState.pack);
        const localizedProd = liveMatch?.product ? localizeProduct(liveMatch.product) : null;

        const brandText = localizedProd?.brand?.name
            ? `${localizedProd.brand.name}${
                  localizedProd.brand.country ? `, ${localizeCountry(localizedProd.brand.country)}` : ''
              }`
            : profile.brand[currentLang] || profile.brand.ru;
        const productName = localizedProd?.name || profile.name;
        const specsList = localizedProd
            ? [
                  localizedProd.specifications?.api,
                  localizedProd.specifications?.acea,
                  localizedProd.specifications?.approvals
              ]
                  .filter(Boolean)
                  .join(' · ') || profile.specs
            : profile.specs;

        const unitPrice = liveMatch?.variant ? Number(liveMatch.variant.price) : profile.prices[cfgState.pack];
        const rawVol = liveMatch?.variant?.volume || packMeta.label.ru;
        const volumeLabel = formatVolume(rawVol);
        const totalSum = Math.round(unitPrice * cfgState.qty * 100) / 100;
        const curr = t('currency.label');
        const pcs = t('unit.pcs');

        const el = (id) => document.getElementById(id);
        if (el('cfg-temp-hint')) el('cfg-temp-hint').textContent = profile.hint[currentLang] || profile.hint.ru;
        if (el('cfg-pack-hint')) el('cfg-pack-hint').textContent = packMeta.hint[currentLang] || packMeta.hint.ru;
        if (el('cfg-product-brand')) el('cfg-product-brand').textContent = brandText;
        if (el('cfg-product-name')) el('cfg-product-name').textContent = productName;
        if (el('cfg-product-specs')) el('cfg-product-specs').textContent = specsList;
        if (el('cfg-qty-val')) el('cfg-qty-val').textContent = String(cfgState.qty);
        if (el('cfg-unit-price')) {
            el('cfg-unit-price').textContent = `${volumeLabel} · ${unitPrice} ${curr} × ${cfgState.qty} ${pcs}`;
        }
        if (el('cfg-total-price')) {
            el('cfg-total-price').innerHTML = `${escapeHtml(totalSum)} <small>${escapeHtml(curr)}</small>`;
        }
        if (el('cfg-total-liters')) {
            el('cfg-total-liters').textContent = `${packMeta.liters * cfgState.qty} ${t('unit.liters')}`;
        }

        const viscTrack = el('cfg-viscosity-track');
        viscTrack?.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-cfg-visc') === cfgState.visc);
        });
        const packTrack = el('cfg-pack-track');
        packTrack?.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-cfg-pack') === cfgState.pack);
        });

        updateSegGlider(viscTrack);
        updateSegGlider(packTrack);
    };

    const viscTrackEl = document.getElementById('cfg-viscosity-track');
    const packTrackEl = document.getElementById('cfg-pack-track');

    viscTrackEl?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cfg-visc]');
        if (!btn) return;
        cfgState.visc = btn.getAttribute('data-cfg-visc') || '5W-30';
        renderConfigurator();
    });

    packTrackEl?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cfg-pack]');
        if (!btn) return;
        cfgState.pack = btn.getAttribute('data-cfg-pack') || '4l';
        renderConfigurator();
    });

    document.getElementById('cfg-qty-minus')?.addEventListener('click', () => {
        cfgState.qty = Math.max(1, cfgState.qty - 1);
        renderConfigurator();
    });

    document.getElementById('cfg-qty-plus')?.addEventListener('click', () => {
        cfgState.qty = Math.min(99, cfgState.qty + 1);
        renderConfigurator();
    });

    document.getElementById('cfg-add-btn')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const profile = CONFIG_PROFILES[cfgState.visc] || CONFIG_PROFILES['5W-30'];
        const packMeta = PACK_META[cfgState.pack] || PACK_META['4l'];
        const liveMatch = findCatalogMatchForConfig(cfgState.visc, cfgState.pack);

        const productObj = liveMatch?.product || {
            id: `cfg-${cfgState.visc}`,
            slug: '',
            name: profile.name
        };
        const variantObj = liveMatch?.variant || {
            id: `cfg-${cfgState.visc}-${cfgState.pack}`,
            volume: packMeta.label.ru,
            price: profile.prices[cfgState.pack]
        };

        addProductToLead(productObj, variantObj, cfgState.qty);

        if (btn instanceof HTMLElement) {
            btn.textContent = t('calc.addedBtn');
            setTimeout(() => {
                btn.textContent = t('calc.addBtn');
            }, 1300);
        }
    });

    const applyCatalogViscosityJump = (saeValue, scrollTargetId = 'catalog') => {
        const viscositySelectEl = document.getElementById('catalog-viscosity');
        if (viscositySelectEl) {
            const exists = Array.from(viscositySelectEl.options).some((opt) => opt.value === saeValue);
            if (!exists && saeValue) {
                const opt = document.createElement('option');
                opt.value = saeValue;
                opt.textContent = saeValue;
                viscositySelectEl.appendChild(opt);
            }
            viscositySelectEl.value = saeValue;
            loadCatalog();
        }
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
    };

    document.getElementById('cfg-filter-btn')?.addEventListener('click', () => {
        applyCatalogViscosityJump(cfgState.visc, 'catalog');
    });

    window.addEventListener('resize', () => {
        updateSegGlider(viscTrackEl);
        updateSegGlider(packTrackEl);
    });

    // Переходы из секции направлений и полосы брендов в каталог
    document.addEventListener('click', (e) => {
        const viscBtn = e.target.closest('[data-jump-visc]');
        if (viscBtn) {
            e.preventDefault();
            const v = viscBtn.getAttribute('data-jump-visc') || '';
            if (CONFIG_PROFILES[v]) {
                cfgState.visc = v;
                renderConfigurator();
            }
            applyCatalogViscosityJump(v, 'catalog');
            return;
        }

        const catBtn = e.target.closest('[data-jump-cat]');
        if (catBtn) {
            e.preventDefault();
            const cat = catBtn.getAttribute('data-jump-cat') || '';
            activeCategorySlug = cat;
            document.querySelectorAll('#catalog-categories .catalog-cat-btn').forEach((b) => {
                b.classList.toggle('active', (b.getAttribute('data-category') || '') === cat);
            });
            loadCatalog();
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            return;
        }

        const brandTile = e.target.closest('[data-brand-filter]');
        if (brandTile) {
            const slug = brandTile.getAttribute('data-brand-filter') || '';
            const brandSel = document.getElementById('catalog-brand');
            if (brandSel && slug) {
                const matchOpt = Array.from(brandSel.options).find((opt) => opt.value.includes(slug));
                if (matchOpt) {
                    e.preventDefault();
                    brandSel.value = matchOpt.value;
                    loadCatalog();
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }
    });

    // ---------------------------------------------------------
    // 2.1. Загрузка и локализация контента сайта из CRM
    // ---------------------------------------------------------
    const translateBanner = (b) => {
        if (currentLang === 'ru') return b;
        let title = b.title || '';
        let subtitle = b.subtitle || '';
        if (/North Sea Lubricants/i.test(title)) {
            title = 'Genuine North Sea Lubricants (Netherlands)';
        }
        if (/Полная линейка/i.test(subtitle)) {
            subtitle = 'Full 5W-30, 10W-40 & 200 L drum range in stock in Dushanbe';
        }
        return { ...b, title, subtitle };
    };

    const translatePromo = (p) => {
        if (currentLang === 'ru') return p;
        let title = p.title || '';
        let description = p.description || '';
        let badgeText = formatVolume(p.badgeText || '');
        if (/Выгода 10%/i.test(title)) {
            title = 'Save 10% on 4 L North Sea Wave Power 5W-30';
            description = 'Seasonal online price: 324 TJS instead of 360 TJS.';
        } else if (/бочки 200/i.test(title)) {
            title = 'Wholesale pricing on 200 L drums for industrial enterprises & fleets';
            description = 'Contract and drum-lot rates on industrial hydraulic, gear, and heavy-duty diesel oils in 200 L drums.';
            badgeText = '200 L Drums';
        }
        return { ...p, title, description, badgeText };
    };

    const translateAddress = (loc) => {
        if (currentLang === 'ru') return { ...loc, displayLine: `г. ${loc.city}, ${loc.address}` };
        let name = loc.name || '';
        let city = loc.city === 'Душанбе' ? 'Dushanbe' : loc.city;
        let address = loc.address || '';
        let workingHours = loc.workingHours || '';

        if (/Центральный склад/i.test(name)) name = 'Central Warehouse & Sales Desk (Dushanbe)';
        if (/Фирменный пункт выдачи/i.test(name)) name = 'Brand Pickup Counter & Store';
        if (/Расулова/i.test(address)) address = '45 J. Rasulov St.';
        if (/Кушониён/i.test(address)) address = 'Kushoniyon Auto Market, Sector A, Pavilion 14';

        workingHours = workingHours
            .replace(/Пн–Сб/g, 'Mon–Sat')
            .replace(/Вс:\s*выходной/gi, 'Sun: closed')
            .replace(/Ежедневно/gi, 'Daily');

        return {
            ...loc,
            name,
            city,
            address,
            workingHours,
            displayLine: `${address}, ${city}`
        };
    };

    function applySiteContent() {
        const data = siteContentCache;
        const heroTitleEl = document.getElementById('crm-hero-title');
        const heroSubEl = document.getElementById('crm-hero-subtitle');
        const delivEl = document.getElementById('crm-delivery-info');
        const aboutTitleEl = document.getElementById('crm-about-title');
        const aboutTextEl = document.getElementById('crm-about-text');
        const wholesaleEl = document.getElementById('crm-wholesale-note');

        if (currentLang === 'en') {
            if (heroTitleEl) heroTitleEl.textContent = t('hero.defaultTitle');
            if (heroSubEl) heroSubEl.textContent = t('hero.defaultSubtitle');
            if (delivEl) delivEl.textContent = t('catalog.defaultDelivery');
            if (aboutTitleEl) aboutTitleEl.textContent = t('about.defaultTitle');
            if (aboutTextEl) aboutTextEl.textContent = t('about.defaultText');
        } else {
            if (heroTitleEl) heroTitleEl.textContent = data?.texts?.homeHeroTitle || t('hero.defaultTitle');
            if (heroSubEl) heroSubEl.textContent = data?.texts?.homeHeroSubtitle || t('hero.defaultSubtitle');
            if (delivEl) delivEl.textContent = data?.texts?.deliveryInfo || t('catalog.defaultDelivery');
            if (aboutTitleEl) aboutTitleEl.textContent = data?.texts?.aboutTitle || t('about.defaultTitle');
            if (aboutTextEl) aboutTextEl.textContent = data?.texts?.aboutText || t('about.defaultText');
        }

        if (wholesaleEl) {
            if (data?.texts?.wholesaleInfo && currentLang === 'ru') {
                wholesaleEl.textContent = data.texts.wholesaleInfo;
                wholesaleEl.hidden = false;
            } else {
                wholesaleEl.hidden = true;
            }
        }

        const phones = Array.isArray(data?.contacts?.phones) ? data.contacts.phones : [];
        const emails = ['lubricants.tj@gmail.com'];
        if (data?.contacts?.whatsappPhone) {
            crmWhatsappNumber = String(data.contacts.whatsappPhone).replace(/\D/g, '') || crmWhatsappNumber;
        }

        if (phones.length > 0) {
            const primaryPhone = phones[0];
            const cleanTel = primaryPhone.replace(/[^\d+]/g, '');
            const quickPhone = document.getElementById('crm-quick-phone');
            const quickPhoneText = document.getElementById('crm-quick-phone-text');
            if (quickPhone) quickPhone.setAttribute('href', `tel:${cleanTel}`);
            if (quickPhoneText) quickPhoneText.textContent = primaryPhone;

            const phonesWrap = document.getElementById('crm-contact-phones');
            if (phonesWrap) {
                phonesWrap.innerHTML = phones
                    .map((p) => {
                        const tel = p.replace(/[^\d+]/g, '');
                        return `<a href="${escapeHtml(safeHref(`tel:${tel}`))}">${escapeHtml(p)}</a>`;
                    })
                    .join('');
            }
        }

        const effectiveEmails = emails.length > 0 ? emails : ['lubricants.tj@gmail.com'];
        if (effectiveEmails.length > 0) {
            const firstMail =
                effectiveEmails[0].match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0] || effectiveEmails[0];
            const quickEmail = document.getElementById('crm-quick-email');
            const quickEmailText = document.getElementById('crm-quick-email-text');
            if (quickEmail) quickEmail.setAttribute('href', `mailto:${firstMail}`);
            if (quickEmailText) quickEmailText.textContent = firstMail;

            const emailsWrap = document.getElementById('crm-contact-emails');
            if (emailsWrap) {
                emailsWrap.innerHTML = effectiveEmails.map((em) => renderContactEmail(em)).join('');
            }
        }

        const footerContacts = document.getElementById('crm-footer-contacts');
        const effectivePhones = phones.length > 0 ? phones : ['+992 918 61 35 00', '+992 900 00 35 00'];
        if (footerContacts) {
            footerContacts.innerHTML = [
                `<h4>${escapeHtml(t('footer.contactsTitle'))}</h4>`,
                ...effectivePhones.map(
                    (p) => `<p><a href="tel:${escapeHtml(p.replace(/[^\d+]/g, ''))}">${escapeHtml(p)}</a></p>`
                ),
                ...effectiveEmails.map((em) => `<p>${renderContactEmail(em)}</p>`)
            ].join('');
        }

        const banners = Array.isArray(data?.banners) ? data.banners : [];
        const promotions = Array.isArray(data?.promotions) ? data.promotions : [];
        const promosSection = document.getElementById('crm-promos-section');
        const bannersList = document.getElementById('crm-banners-list');
        const promosGrid = document.getElementById('crm-promotions-grid');

        if (promosSection && bannersList && promosGrid) {
            if (banners.length === 0 && promotions.length === 0) {
                promosSection.hidden = true;
            } else {
                promosSection.hidden = false;
                bannersList.innerHTML = banners
                    .map((rawB) => {
                        const b = translateBanner(rawB);
                        const imgSrc = resolveMediaUrl(b.imageUrl);
                        const btnHtml = b.linkUrl
                            ? `<a href="${escapeHtml(safeHref(b.linkUrl, '#catalog'))}" class="btn btn-amber btn-sm">${escapeHtml(t('crm.bannerCta'))}</a>`
                            : '';
                        return `
                            <article class="crm-banner-card">
                                <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(b.title)}" class="crm-banner-bg" loading="lazy">
                                <div class="crm-banner-overlay"></div>
                                <div class="crm-banner-content">
                                    <h3>${escapeHtml(b.title)}</h3>
                                    ${b.subtitle ? `<p>${escapeHtml(b.subtitle)}</p>` : ''}
                                    ${btnHtml}
                                </div>
                            </article>
                        `;
                    })
                    .join('');

                promosGrid.innerHTML = promotions
                    .map((rawP) => {
                        const p = translatePromo(rawP);
                        return `
                            <article class="crm-promo-card">
                                ${p.badgeText ? `<span class="crm-promo-badge">${escapeHtml(p.badgeText)}</span>` : ''}
                                <h4>${escapeHtml(p.title)}</h4>
                                <p>${escapeHtml(p.description)}</p>
                            </article>
                        `;
                    })
                    .join('');
            }
        }

        const addresses = Array.isArray(data?.addresses) ? data.addresses : [];
        const mainAddrEl = document.getElementById('crm-main-address');
        if (addresses.length > 0) {
            const firstLoc = translateAddress(addresses[0]);
            if (mainAddrEl) {
                mainAddrEl.textContent = `${firstLoc.displayLine} (${firstLoc.workingHours})`;
            }

            const locWrap = document.getElementById('crm-locations-wrap');
            const locGrid = document.getElementById('crm-locations-grid');
            if (locWrap && locGrid) {
                locWrap.hidden = false;
                const typeMap = {
                    WAREHOUSE: t('loc.warehouse'),
                    STORE: t('loc.store'),
                    OFFICE: t('loc.office')
                };
                locGrid.innerHTML = addresses
                    .map((rawLoc) => {
                        const loc = translateAddress(rawLoc);
                        const typeLabel = typeMap[loc.type] || t('loc.point');
                        const phonesLine =
                            Array.isArray(loc.phones) && loc.phones.length > 0
                                ? `<div class="crm-location-meta"><strong>${escapeHtml(t('loc.telLabel'))}</strong> ${escapeHtml(loc.phones.join(', '))}</div>`
                                : '';
                        const mapHtml = loc.mapLink
                            ? `<a href="${escapeHtml(safeHref(loc.mapLink))}" target="_blank" rel="noopener noreferrer" class="crm-location-map">${escapeHtml(t('loc.openMap'))}</a>`
                            : '';
                        return `
                            <article class="crm-location-card">
                                <span class="crm-location-type">${escapeHtml(typeLabel)}</span>
                                <h4>${escapeHtml(loc.name)}</h4>
                                <div class="crm-location-meta"><strong>${escapeHtml(t('loc.addrLabel'))}</strong> ${escapeHtml(loc.displayLine)}</div>
                                <div class="crm-location-meta"><strong>${escapeHtml(t('loc.hoursLabel'))}</strong> ${escapeHtml(loc.workingHours)}</div>
                                ${phonesLine}
                                ${mapHtml}
                            </article>
                        `;
                    })
                    .join('');
            }
        } else if (mainAddrEl) {
            mainAddrEl.textContent = t('contacts.defaultAddr');
        }
    }

    async function loadSiteContent() {
        try {
            const res = await fetch(`${API_BASE}/api/site-content`, { cache: 'no-store' });
            if (!res.ok) return;
            siteContentCache = await res.json();
            applySiteContent();
        } catch {
            applySiteContent();
        }
    }

    // ---------------------------------------------------------
    // 2.2. Каталог товаров (GET /api/catalog)
    // ---------------------------------------------------------
    const catalogGrid = document.getElementById('catalog-grid');
    const categoriesBar = document.getElementById('catalog-categories');
    const brandSelect = document.getElementById('catalog-brand');
    const viscositySelect = document.getElementById('catalog-viscosity');
    const searchInput = document.getElementById('catalog-search');
    const inStockCheckbox = document.getElementById('catalog-instock');

    const selectedVariantByProduct = new Map();

    function renderFilterControls() {
        const filters = catalogFiltersCache;
        if (!filters) return;

        if (categoriesBar && Array.isArray(filters.categories)) {
            const buttonsHtml = [
                `<button type="button" class="catalog-cat-btn ${activeCategorySlug === '' ? 'active' : ''}" data-category="">${escapeHtml(t('catalog.allItems'))}</button>`,
                ...filters.categories.map((c) => {
                    const label = currentLang === 'en' ? CATEGORY_EN[c.slug] || c.name : c.name;
                    return `<button type="button" class="catalog-cat-btn ${activeCategorySlug === c.slug ? 'active' : ''}" data-category="${escapeHtml(c.slug)}">${escapeHtml(label)}</button>`;
                })
            ].join('');
            categoriesBar.innerHTML = buttonsHtml;

            categoriesBar.querySelectorAll('.catalog-cat-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activeCategorySlug = btn.getAttribute('data-category') || '';
                    categoriesBar.querySelectorAll('.catalog-cat-btn').forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    loadCatalog();
                });
            });
        }

        if (brandSelect && Array.isArray(filters.brands)) {
            const prevVal = brandSelect.value;
            brandSelect.innerHTML = [
                `<option value="">${escapeHtml(t('catalog.allBrands'))}</option>`,
                ...filters.brands.map((b) => `<option value="${escapeHtml(b.slug)}">${escapeHtml(b.name)}</option>`)
            ].join('');
            brandSelect.value = prevVal;
        }

        if (viscositySelect && Array.isArray(filters.viscosities)) {
            const prevVal = viscositySelect.value;
            viscositySelect.innerHTML = [
                `<option value="">${escapeHtml(t('catalog.allVisc'))}</option>`,
                ...filters.viscosities.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
            ].join('');
            if (prevVal) {
                const hasPrev = Array.from(viscositySelect.options).some((o) => o.value === prevVal);
                if (!hasPrev) {
                    const extra = document.createElement('option');
                    extra.value = prevVal;
                    extra.textContent = prevVal;
                    viscositySelect.appendChild(extra);
                }
                viscositySelect.value = prevVal;
            }
        }
    }

    function getActiveVariant(product) {
        const variants = product.variants || [];
        if (variants.length === 0) return null;
        const chosenId = selectedVariantByProduct.get(product.id);
        if (chosenId) {
            const found = variants.find((v) => v.id === chosenId);
            if (found) return found;
        }
        const firstInStock = variants.find((v) => v.inStock);
        const fallback = firstInStock || variants[0];
        selectedVariantByProduct.set(product.id, fallback.id);
        return fallback;
    }

    function renderCatalogCards(items) {
        if (!catalogGrid) return;
        if (!items || items.length === 0) {
            catalogGrid.innerHTML = `<div class="catalog-empty">${escapeHtml(t('catalog.empty'))}</div>`;
            return;
        }

        const curr = t('currency.label');

        catalogGrid.innerHTML = items
            .map((rawProduct) => {
                const product = localizeProduct(rawProduct);
                const activeVariant = getActiveVariant(rawProduct);
                const imgUrl = resolveMediaUrl(rawProduct.primaryImage?.thumbUrl || rawProduct.primaryImage?.url);
                const variantInStock = activeVariant ? activeVariant.inStock : rawProduct.inStock;

                let discountBadge = '';
                if (activeVariant && activeVariant.oldPrice && activeVariant.oldPrice > activeVariant.price) {
                    const pct = activeVariant.discountPercent
                        ? `-${Math.round(activeVariant.discountPercent)}%`
                        : t('catalog.discount');
                    discountBadge = `<span class="catalog-discount-badge">${escapeHtml(pct)}</span>`;
                }

                const specsParts = [
                    rawProduct.specifications?.api,
                    rawProduct.specifications?.acea,
                    rawProduct.specifications?.approvals
                ].filter(Boolean);

                const variantsHtml = (rawProduct.variants || [])
                    .map(
                        (v) => `
                        <button
                            type="button"
                            class="variant-pill ${activeVariant?.id === v.id ? 'active' : ''} ${!v.inStock ? 'unavailable' : ''}"
                            data-action="select-variant"
                            data-product-id="${escapeHtml(rawProduct.id)}"
                            data-variant-id="${escapeHtml(v.id)}"
                        >${escapeHtml(formatVolume(v.volume))}</button>
                    `
                    )
                    .join('');

                return `
                    <article class="catalog-card" data-product-card="${escapeHtml(rawProduct.id)}">
                        <div class="catalog-card-media" data-action="open-modal" data-product-id="${escapeHtml(rawProduct.id)}">
                            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.name)}" loading="lazy">
                            <div class="catalog-badges-top">
                                ${discountBadge}
                                <span class="catalog-stock-badge ${variantInStock ? 'in-stock' : 'out-stock'}">
                                    ${escapeHtml(variantInStock ? t('catalog.inStockBadge') : t('catalog.outStockBadge'))}
                                </span>
                            </div>
                        </div>

                        <div class="catalog-card-body">
                            <div class="catalog-meta-line">
                                <span>${escapeHtml(rawProduct.brand?.name || '')}</span>
                                ${rawProduct.viscosity ? `<span class="catalog-viscosity-tag">${escapeHtml(rawProduct.viscosity)}</span>` : ''}
                            </div>

                            <h3 class="catalog-card-title" data-action="open-modal" data-product-id="${escapeHtml(rawProduct.id)}">
                                ${escapeHtml(product.name)}
                            </h3>

                            ${specsParts.length > 0 ? `<div class="catalog-specs-line">${escapeHtml(specsParts.join(' · '))}</div>` : ''}

                            ${
                                rawProduct.variants?.length > 0
                                    ? `
                                <div class="catalog-variants-wrap">
                                    <span class="catalog-variants-label">${escapeHtml(t('catalog.selectPack'))}</span>
                                    <div class="catalog-variant-pills">${variantsHtml}</div>
                                </div>
                            `
                                    : ''
                            }

                            <div class="catalog-card-footer">
                                <div class="catalog-price-box">
                                    ${
                                        activeVariant?.oldPrice
                                            ? `<span class="catalog-old-price">${escapeHtml(activeVariant.oldPrice)} ${escapeHtml(curr)}</span>`
                                            : ''
                                    }
                                    <span class="catalog-current-price">
                                        ${activeVariant ? escapeHtml(activeVariant.price) : '—'} <small>${escapeHtml(curr)}</small>
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    class="btn btn-carbon catalog-add-btn"
                                    data-action="add-to-lead"
                                    data-product-id="${escapeHtml(rawProduct.id)}"
                                >
                                    ${escapeHtml(t('catalog.addBtn'))}
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    let totalInStockCount = 0;
    const heroStockBadge = document.getElementById('hero-live-stock-count');
    const heroSaeGrid = document.getElementById('hero-sae-grid');

    function renderHeroStockPill() {
        if (!heroStockBadge) return;
        heroStockBadge.textContent =
            totalInStockCount > 0
                ? t('hero.inStockCount', { n: totalInStockCount })
                : t('hero.inStockFallback');
    }

    function syncHeroSaeActiveState() {
        if (!heroSaeGrid) return;
        const selectedVisc = viscositySelect?.value || '';
        heroSaeGrid.querySelectorAll('.spec-sae-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-sae') === selectedVisc && selectedVisc !== '');
        });
    }

    async function loadCatalog() {
        if (!catalogGrid) return;
        try {
            const qs = new URLSearchParams();
            if (activeCategorySlug) qs.set('category', activeCategorySlug);
            if (brandSelect?.value) qs.set('brand', brandSelect.value);
            if (viscositySelect?.value) qs.set('viscosity', viscositySelect.value);
            if (inStockCheckbox?.checked) qs.set('inStock', 'true');
            if (searchInput?.value.trim()) qs.set('q', searchInput.value.trim());

            const res = await fetch(`${API_BASE}/api/catalog?${qs.toString()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error('Catalog error');
            const data = await res.json();

            if (!catalogFiltersCache && data.filters) {
                catalogFiltersCache = data.filters;
                renderFilterControls();
            }

            catalogItemsCache = data.items || [];
            catalogLoadedOk = true;

            if (totalInStockCount === 0 && catalogItemsCache.length > 0) {
                totalInStockCount = catalogItemsCache.filter((item) => item.inStock).length;
            }
            renderHeroStockPill();

            syncHeroSaeActiveState();
            renderCatalogCards(catalogItemsCache);
            renderConfigurator();
        } catch {
            catalogLoadedOk = false;
            catalogGrid.innerHTML = `<div class="catalog-empty">${escapeHtml(t('catalog.offline'))}</div>`;
        }
    }

    heroSaeGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('button.spec-sae-btn');
        if (!btn) return;
        const saeValue = btn.getAttribute('data-sae') || '';
        if (CONFIG_PROFILES[saeValue]) {
            cfgState.visc = saeValue;
            renderConfigurator();
        }
        if (viscositySelect) {
            const optionExists = Array.from(viscositySelect.options).some((opt) => opt.value === saeValue);
            if (!optionExists && saeValue) {
                const opt = document.createElement('option');
                opt.value = saeValue;
                opt.textContent = saeValue;
                viscositySelect.appendChild(opt);
            }
            viscositySelect.value = viscositySelect.value === saeValue ? '' : saeValue;
            loadCatalog();
        }
        document.getElementById('warehouse-configurator')?.scrollIntoView({ behavior: 'smooth' });
    });

    let searchDebounce;
    searchInput?.addEventListener('input', () => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(loadCatalog, 250);
    });
    brandSelect?.addEventListener('change', loadCatalog);
    viscositySelect?.addEventListener('change', loadCatalog);
    inStockCheckbox?.addEventListener('change', loadCatalog);

    catalogGrid?.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const action = target.getAttribute('data-action');
        const productId = target.getAttribute('data-product-id');
        const product = catalogItemsCache.find((p) => p.id === productId);
        if (!product) return;

        if (action === 'select-variant') {
            const variantId = target.getAttribute('data-variant-id');
            if (variantId) {
                selectedVariantByProduct.set(product.id, variantId);
                renderCatalogCards(catalogItemsCache);
            }
        } else if (action === 'add-to-lead') {
            const variant = getActiveVariant(product);
            addProductToLead(product, variant, 1);
            target.classList.add('added');
            target.textContent = t('catalog.addedBtn');
            setTimeout(() => {
                target.classList.remove('added');
                target.textContent = t('catalog.addBtn');
            }, 1200);
        } else if (action === 'open-modal') {
            openProductModal(product);
        }
    });

    // ---------------------------------------------------------
    // 2.3. Модальное окно подробностей товара
    // ---------------------------------------------------------
    const productModal = document.getElementById('product-modal');
    const productModalBody = document.getElementById('product-modal-body');
    const productModalClose = document.getElementById('product-modal-close');
    let lastModalTrigger = null;

    function closeProductModal() {
        if (!productModal || productModal.hidden) return;
        productModal.hidden = true;
        openModalProductId = null;
        document.body.style.overflow = '';
        if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
            lastModalTrigger.focus();
            lastModalTrigger = null;
        }
    }

    productModalClose?.addEventListener('click', closeProductModal);
    productModal?.addEventListener('click', (e) => {
        if (e.target === productModal) closeProductModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (productModal && !productModal.hidden) {
                e.preventDefault();
                closeProductModal();
                return;
            }
            if (mobileMenu?.classList.contains('active')) {
                closeMenu();
                burgerBtn?.focus();
            }
        }

        if (e.key === 'Tab' && productModal && !productModal.hidden) {
            const focusables = Array.from(
                productModal.querySelectorAll(
                    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            );
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    function openProductModal(rawProduct, preserveTrigger = false) {
        if (!productModal || !productModalBody) return;
        openModalProductId = rawProduct.id;
        const product = localizeProduct(rawProduct);
        const activeVariant = getActiveVariant(rawProduct);
        const curr = t('currency.label');
        const images = rawProduct.images?.length
            ? rawProduct.images
            : rawProduct.primaryImage
              ? [rawProduct.primaryImage]
              : [];
        const mainImgUrl = resolveMediaUrl(images[0]?.url);

        const specs = [
            rawProduct.specifications?.api ? `<div><strong>API:</strong> ${escapeHtml(rawProduct.specifications.api)}</div>` : '',
            rawProduct.specifications?.acea ? `<div><strong>ACEA:</strong> ${escapeHtml(rawProduct.specifications.acea)}</div>` : '',
            rawProduct.specifications?.approvals
                ? `<div><strong>${escapeHtml(t('modal.approvals'))}</strong> ${escapeHtml(rawProduct.specifications.approvals)}</div>`
                : ''
        ].filter(Boolean);

        const carsHtml =
            Array.isArray(product.suitableFor) && product.suitableFor.length > 0
                ? `<div style="margin-top:14px;">
                    <strong style="font-size:13px;">${escapeHtml(t('modal.suitableFor'))}</strong>
                    <div class="catalog-car-tags">
                        ${product.suitableFor.map((c) => `<span class="catalog-car-tag">${escapeHtml(c)}</span>`).join('')}
                    </div>
                   </div>`
                : '';

        const thumbsHtml =
            images.length > 1
                ? `<div class="catalog-modal-thumbs">
                    ${images
                        .map(
                            (img, idx) =>
                                `<img src="${escapeHtml(resolveMediaUrl(img.thumbUrl || img.url))}" data-full-src="${escapeHtml(resolveMediaUrl(img.url))}" class="${idx === 0 ? 'active' : ''}" alt="">`
                        )
                        .join('')}
                   </div>`
                : '';

        productModalBody.innerHTML = `
            <div class="catalog-modal-layout">
                <div>
                    <img id="modal-main-img" src="${escapeHtml(mainImgUrl)}" alt="${escapeHtml(product.name)}" style="width:100%;border-radius:6px;border:1px solid #dce2ea;">
                    ${thumbsHtml}
                </div>
                <div>
                    <div class="catalog-meta-line" style="margin-bottom:8px;">
                        <span>${escapeHtml(rawProduct.brand?.name || '')}</span>
                        ${rawProduct.viscosity ? `<span class="catalog-viscosity-tag">${escapeHtml(rawProduct.viscosity)}</span>` : ''}
                    </div>
                    <h3 id="product-modal-title" style="font-size:24px;margin-bottom:12px;color:#0f172a;">${escapeHtml(product.name)}</h3>
                    <p style="font-size:15px;color:#334155;margin-bottom:16px;">${escapeHtml(product.description || '')}</p>
                    ${specs.length > 0 ? `<div style="font-size:14px;color:#475569;display:grid;gap:4px;">${specs.join('')}</div>` : ''}
                    ${carsHtml}
                    <div style="margin-top:22px;padding-top:16px;border-top:1px solid #dce2ea;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <div class="catalog-price-box">
                            ${activeVariant?.oldPrice ? `<span class="catalog-old-price">${escapeHtml(activeVariant.oldPrice)} ${escapeHtml(curr)}</span>` : ''}
                            <span class="catalog-current-price">
                                ${activeVariant ? `${escapeHtml(activeVariant.price)} <small>${escapeHtml(curr)} (${escapeHtml(formatVolume(activeVariant.volume))})</small>` : ''}
                            </span>
                        </div>
                        <button type="button" class="btn btn-amber btn-sm" id="modal-add-lead-btn">${escapeHtml(t('modal.addBtn'))}</button>
                    </div>
                </div>
            </div>
        `;

        productModalBody.querySelectorAll('.catalog-modal-thumbs img').forEach((thumb) => {
            thumb.addEventListener('click', () => {
                const mainImg = document.getElementById('modal-main-img');
                if (mainImg) mainImg.setAttribute('src', thumb.getAttribute('data-full-src') || '');
                productModalBody.querySelectorAll('.catalog-modal-thumbs img').forEach((elThumb) => elThumb.classList.remove('active'));
                thumb.classList.add('active');
            });
        });

        document.getElementById('modal-add-lead-btn')?.addEventListener('click', () => {
            addProductToLead(rawProduct, activeVariant, 1);
            closeProductModal();
            document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
        });

        if (!preserveTrigger) {
            lastModalTrigger = document.activeElement;
            productModal.hidden = false;
            document.body.style.overflow = 'hidden';
            productModalClose?.focus();
        }
    }

    // ---------------------------------------------------------
    // 2.4. Плавающий док спецификации и отправка в CRM + WhatsApp
    // ---------------------------------------------------------
    const selectedLeadBox = document.getElementById('selected-lead-box');
    const selectedLeadList = document.getElementById('selected-lead-list');
    const selectedLeadTotal = document.getElementById('selected-lead-total');
    const clearSelectedBtn = document.getElementById('clear-selected-btn');
    const floatingLeadBar = document.getElementById('floating-lead-bar');
    const floatingLeadSummary = document.getElementById('floating-lead-summary');
    const floatingLeadCount = document.getElementById('floating-lead-count');

    function addProductToLead(product, variant, addQty = 1) {
        const safeQty = Math.max(1, Number(addQty) || 1);
        const isSyntheticId = String(product.id || '').startsWith('cfg-');
        const key = `${product.id}:${variant?.id || 'default'}`;
        const existing = selectedLeadItems.find((i) => i.key === key);
        if (existing) {
            existing.quantity += safeQty;
        } else {
            selectedLeadItems.push({
                key,
                slug: product.slug || '',
                productId: isSyntheticId ? undefined : product.id,
                variantId: isSyntheticId ? undefined : variant?.id || undefined,
                productName: product.name,
                volume: variant?.volume || '',
                price: variant ? Number(variant.price) : 0,
                quantity: safeQty
            });
        }
        persistSelectedItems(true);
    }

    function renderSelectedLeadItems(animateDock = false) {
        const totalQty = selectedLeadItems.reduce((acc, i) => acc + i.quantity, 0);
        const totalSum = Math.round(selectedLeadItems.reduce((acc, i) => acc + i.price * i.quantity, 0) * 100) / 100;
        const curr = t('currency.label');
        const pcs = t('unit.pcs');

        if (floatingLeadBar && floatingLeadSummary) {
            if (totalQty > 0) {
                floatingLeadBar.hidden = false;
                if (floatingLeadCount) {
                    floatingLeadCount.textContent = String(totalQty);
                    if (animateDock && !prefersReducedMotion) {
                        floatingLeadCount.classList.remove('bump');
                        void floatingLeadCount.offsetWidth;
                        floatingLeadCount.classList.add('bump');
                        setTimeout(() => floatingLeadCount.classList.remove('bump'), 280);
                    }
                }
                floatingLeadSummary.textContent = t('dock.summary', { qty: totalQty, sum: totalSum });
            } else {
                floatingLeadBar.hidden = true;
            }
        }

        if (!selectedLeadBox || !selectedLeadList || !selectedLeadTotal) return;
        if (selectedLeadItems.length === 0) {
            selectedLeadBox.hidden = true;
            return;
        }

        selectedLeadBox.hidden = false;
        selectedLeadList.innerHTML = selectedLeadItems
            .map((item) => {
                const displayName =
                    currentLang === 'en' && item.slug && PRODUCT_EN[item.slug]?.name
                        ? PRODUCT_EN[item.slug].name
                        : item.productName;
                const displayVol = formatVolume(item.volume);
                return `
                <li class="selected-lead-item">
                    <div class="selected-lead-item-info">
                        <strong>${escapeHtml(displayName)}</strong>
                        <span>${displayVol ? `${escapeHtml(displayVol)} · ` : ''}${escapeHtml(item.price)} ${escapeHtml(curr)} / ${escapeHtml(pcs)}</span>
                    </div>
                    <div class="selected-lead-controls">
                        <button type="button" class="qty-step-btn" data-qty-key="${escapeHtml(item.key)}" data-delta="-1">&minus;</button>
                        <strong>${escapeHtml(item.quantity)}</strong>
                        <button type="button" class="qty-step-btn" data-qty-key="${escapeHtml(item.key)}" data-delta="1">+</button>
                    </div>
                </li>
            `;
            })
            .join('');

        selectedLeadTotal.textContent = t('lead.approxTotal', { sum: totalSum });
    }

    selectedLeadList?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-qty-key]');
        if (!btn) return;
        const key = btn.getAttribute('data-qty-key');
        const delta = Number(btn.getAttribute('data-delta') || 0);
        selectedLeadItems = selectedLeadItems
            .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
            .filter((item) => item.quantity > 0);
        persistSelectedItems(true);
    });

    clearSelectedBtn?.addEventListener('click', () => {
        selectedLeadItems = [];
        persistSelectedItems(false);
    });

    const leadForm = document.getElementById('lead-form');
    const submitBtn = document.getElementById('lead-submit-btn');
    const resultBox = document.getElementById('form-result-box');
    const formStatus = document.getElementById('form-status');
    const whatsappBtn = document.getElementById('lead-whatsapp-btn');

    if (leadForm) {
        leadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!leadForm.checkValidity()) {
                leadForm.reportValidity();
                return;
            }

            const formData = new FormData(leadForm);
            const getVal = (name) => (formData.get(name) || '').toString().trim();

            const name = getVal('name') || (currentLang === 'en' ? 'Website Client' : 'Клиент с сайта');
            const company = getVal('company');
            const phone = getVal('phone');
            const email = getVal('email');
            const direction = getVal('direction');
            const rawComment = getVal('comment');
            const honeypot = getVal('website');

            const commentParts = [];
            if (currentLang === 'en') commentParts.push('Lang: EN');
            if (company) commentParts.push(`Компания: ${company}`);
            if (email) commentParts.push(`Email: ${email}`);
            if (direction) commentParts.push(`Направление: ${direction}`);
            if (rawComment) commentParts.push(rawComment);
            const combinedComment = commentParts.join(' | ');

            const itemsSnapshot = [...selectedLeadItems];

            const waLines =
                currentLang === 'en'
                    ? [
                          'Quote Request — PRIMARY OIL L.L.C.',
                          '',
                          `Name: ${name}`,
                          company ? `Company: ${company}` : null,
                          `Phone: ${phone}`,
                          email ? `Email: ${email}` : null,
                          direction ? `Direction: ${direction}` : null
                      ].filter(Boolean)
                    : [
                          'Заявка с сайта PRIMARY OIL L.L.C.',
                          '',
                          `Имя: ${name}`,
                          company ? `Компания: ${company}` : null,
                          `Телефон: ${phone}`,
                          email ? `Почта: ${email}` : null,
                          direction ? `Направление: ${direction}` : null
                      ].filter(Boolean);

            if (itemsSnapshot.length > 0) {
                waLines.push('', currentLang === 'en' ? 'Selected items:' : 'Выбранные товары:');
                itemsSnapshot.forEach((it) => {
                    const vol = formatVolume(it.volume);
                    waLines.push(
                        `- ${it.productName}${vol ? ` (${vol})` : ''} x ${it.quantity} (${it.price} TJS)`
                    );
                });
            }
            if (rawComment) {
                waLines.push('', `${currentLang === 'en' ? 'Note' : 'Комментарий'}: ${rawComment}`);
            }

            const whatsappUrl = `https://wa.me/${crmWhatsappNumber}?text=${encodeURIComponent(waLines.join('\n'))}`;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = t('form.submitting');
            }
            if (resultBox) {
                resultBox.hidden = true;
                resultBox.classList.remove('is-error');
            }

            try {
                const res = await fetch(`${API_BASE}/api/leads`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name,
                        phone,
                        comment: combinedComment || null,
                        website: honeypot,
                        items: itemsSnapshot.map((it) => ({
                            productId: it.productId,
                            variantId: it.variantId,
                            productName: it.productName,
                            volume: it.volume,
                            quantity: it.quantity
                        }))
                    })
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data.error || t('form.errorFallback'));
                }

                selectedLeadItems = [];
                persistSelectedItems(false);
                leadForm.reset();

                if (resultBox && formStatus && whatsappBtn) {
                    resultBox.hidden = false;
                    formStatus.textContent = currentLang === 'en' ? t('form.success') : data.message || t('form.success');
                    whatsappBtn.setAttribute('href', whatsappUrl);
                    whatsappBtn.hidden = false;
                }
            } catch (err) {
                if (resultBox && formStatus && whatsappBtn) {
                    resultBox.hidden = false;
                    resultBox.classList.add('is-error');
                    formStatus.textContent =
                        err instanceof Error && err.message && currentLang === 'ru'
                            ? t('form.errorWithWa', { msg: err.message })
                            : t('form.errorFallback');
                    whatsappBtn.setAttribute('href', whatsappUrl);
                    whatsappBtn.hidden = false;
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = t('form.submit');
                }
            }
        });
    }

    // =========================================================
    // 3. Применение выбранного языка ко всей странице
    // =========================================================
    function applyLanguage(lang, persist = true) {
        currentLang = lang === 'en' ? 'en' : 'ru';
        document.documentElement.lang = currentLang;
        document.title = t('meta.title');
        document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.desc'));

        if (persist) {
            try {
                localStorage.setItem(LANG_STORAGE_KEY, currentLang);
            } catch {
                // ignore storage errors
            }
        }

        document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
            const active = btn.getAttribute('data-lang-btn') === currentLang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (key) el.textContent = t(key);
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (key) el.setAttribute('placeholder', t(key));
        });

        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            const key = el.getAttribute('data-i18n-aria');
            if (key) el.setAttribute('aria-label', t(key));
        });

        document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
            const key = el.getAttribute('data-i18n-alt');
            if (key) el.setAttribute('alt', t(key));
        });

        applySiteContent();
        renderHeroStockPill();
        renderFilterControls();
        if (catalogLoadedOk) {
            renderCatalogCards(catalogItemsCache);
        }
        renderConfigurator();
        renderSelectedLeadItems(false);

        if (openModalProductId && productModal && !productModal.hidden) {
            const openProd = catalogItemsCache.find((p) => p.id === openModalProductId);
            if (openProd) openProductModal(openProd, true);
        }

        requestAnimationFrame(() => {
            updateSegGlider(viscTrackEl);
            updateSegGlider(packTrackEl);
        });
    }

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextLang = btn.getAttribute('data-lang-btn') || 'ru';
            if (nextLang !== currentLang) {
                applyLanguage(nextLang, true);
            }
        });
    });

    // Инициализация при открытии страницы
    applyLanguage(currentLang, false);
    loadSiteContent();
    loadCatalog();
});
