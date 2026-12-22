import type { Language } from './translations';
import type { FormData, FormErrors } from './form-utils';

/**
 * "Quick" questionnaires: answered mostly by tapping chips.
 * Follow-up questions appear only when they are relevant (showIf).
 */

export type L = { ru: string; en: string; de: string };
const L = (ru: string, en: string, de: string): L => ({ ru, en, de });

export interface QOption {
  value: string;
  label: L;
  /** Means "no complaints": selecting it clears other choices in a multi field; used by "All fine" button. */
  none?: boolean;
  /** Short label for compact one-line rows. */
  short?: L;
}

export type QKind = 'number' | 'single' | 'multi' | 'text' | 'textarea';

export interface QField {
  id: string;
  kind: QKind;
  label: L;
  /** Single choice shown as one compact row: label on the left, short options on the right. */
  compact?: boolean;
  hint?: L;
  options?: QOption[];
  unit?: L;
  min?: number;
  max?: number;
  placeholder?: L;
  /** Defaults: single/multi/number are required, text/textarea optional. */
  required?: boolean;
  /** Field is shown only when the referenced field's answer matches. */
  showIf?: { id: string; in?: string[]; notIn?: string[] };
}

export interface QSection {
  id: string;
  title: L;
  icon: string;
  fields: QField[];
}

// ---------- Shared options ----------

const NO = 'no';
const YES = 'yes';

const yesNo: QOption[] = [
  { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
  { value: YES, label: L('Да', 'Yes', 'Ja') },
];

const since: QOption[] = [
  { value: 'lt1', label: L('Меньше года', 'Less than a year', 'Weniger als 1 Jahr') },
  { value: '1_3', label: L('1–3 года', '1–3 years', '1–3 Jahre') },
  { value: '3_5', label: L('3–5 лет', '3–5 years', '3–5 Jahre') },
  { value: 'gt5', label: L('Больше 5 лет', 'More than 5 years', 'Mehr als 5 Jahre') },
];

const treatment: QOption[] = [
  { value: 'none', label: L('Не лечилась', 'Not treated', 'Nicht behandelt') },
  { value: 'past', label: L('Лечилась раньше', 'Treated in the past', 'Früher behandelt') },
  { value: 'now', label: L('Лечусь сейчас', 'Currently treated', 'Derzeit in Behandlung') },
];

// Water: "less than 0.5 L", then every 0.5 L, then "more than …" (asks for the exact amount)
const liters = (n: number) => {
  const ru = String(n).replace('.', ',');
  return { value: `l${String(n).replace('.', '_')}`, label: L(`${ru} л`, `${n} L`, `${ru} L`) };
};
const waterScale = (max: number): QOption[] => {
  const steps: QOption[] = [];
  for (let n = 0.5; n <= max; n += 0.5) steps.push(liters(n));
  const maxRu = String(max).replace('.', ',');
  return [
    { value: 'lt0_5', label: L('Меньше 0,5 л', 'Less than 0.5 L', 'Weniger als 0,5 L') },
    ...steps,
    { value: 'more', label: L(`Больше ${maxRu} л`, `More than ${max} L`, `Mehr als ${maxRu} L`) },
  ];
};
const waterAdult = waterScale(4);
const waterChild = waterScale(1.5);
const waterExact: QField = {
  id: 'water_exact', kind: 'text', required: true,
  label: L('Сколько именно?', 'How much exactly?', 'Wie viel genau?'),
  placeholder: L('например, 5 л', 'e.g. 5 L', 'z. B. 5 L'),
  showIf: { id: 'water', in: ['more'] },
};

const headacheFreq: QOption[] = [
  { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
  { value: 'rare', label: L('Редко', 'Rarely', 'Selten') },
  { value: 'monthly', label: L('Несколько раз в месяц', 'A few times a month', 'Mehrmals im Monat') },
  { value: 'weekly', label: L('Каждую неделю', 'Every week', 'Jede Woche') },
  { value: 'daily', label: L('Почти каждый день', 'Almost daily', 'Fast täglich') },
];

const coldFreqAdult: QOption[] = [
  { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
  { value: '1_2', label: L('1–2 раза в год', '1–2 times a year', '1–2 Mal im Jahr'), short: L('1–2', '1–2', '1–2') },
  { value: '3plus', label: L('3+ раз в год', '3+ times a year', '3+ Mal im Jahr'), short: L('3+', '3+', '3+') },
  { value: 'chronic', label: L('Хронический', 'Chronic', 'Chronisch'), short: L('Хрон.', 'Chron.', 'Chron.') },
];

const coldFreqChild: QOption[] = [
  { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
  { value: '1_2', label: L('1–2 раза в год', '1–2 times a year', '1–2 Mal im Jahr'), short: L('1–2', '1–2', '1–2') },
  { value: '3_5', label: L('3–5 раз в год', '3–5 times a year', '3–5 Mal im Jahr'), short: L('3–5', '3–5', '3–5') },
  { value: '6plus', label: L('6+ раз в год', '6+ times a year', '6+ Mal im Jahr'), short: L('6+', '6+', '6+') },
  { value: 'chronic', label: L('Хронический', 'Chronic', 'Chronisch'), short: L('Хрон.', 'Chron.', 'Chron.') },
];

const commonColdAdult: QOption[] = [
  { value: NO, label: L('Почти не болею', 'Hardly ever', 'Fast nie'), none: true, short: L('Редко', 'Rarely', 'Selten') },
  { value: '1_2', label: L('1–2 раза в год', '1–2 times a year', '1–2 Mal im Jahr'), short: L('1–2', '1–2', '1–2') },
  { value: '3_4', label: L('3–4 раза в год', '3–4 times a year', '3–4 Mal im Jahr'), short: L('3–4', '3–4', '3–4') },
  { value: '5plus', label: L('5+ раз в год', '5+ times a year', '5+ Mal im Jahr'), short: L('5+', '5+', '5+') },
];

const commonColdChild: QOption[] = [
  { value: NO, label: L('Почти не болеет', 'Hardly ever', 'Fast nie'), none: true, short: L('Редко', 'Rarely', 'Selten') },
  { value: '1_3', label: L('1–3 раза в год', '1–3 times a year', '1–3 Mal im Jahr'), short: L('1–3', '1–3', '1–3') },
  { value: '4_6', label: L('4–6 раз в год', '4–6 times a year', '4–6 Mal im Jahr'), short: L('4–6', '4–6', '4–6') },
  { value: '7plus', label: L('7+ раз в год', '7+ times a year', '7+ Mal im Jahr'), short: L('7+', '7+', '7+') },
];

const commonCold = (options: QOption[]): QField => ({
  id: 'common_cold', kind: 'single', compact: true, label: L('Простуды', 'Colds', 'Erkältungen'), options,
  hint: L('Сколько раз в год', 'How many times a year', 'Wie oft im Jahr'),
});

const stomach: QOption[] = [
  { value: NO, label: L('Нет проблем', 'No problems', 'Keine Beschwerden'), none: true },
  { value: 'heartburn', label: L('Изжога', 'Heartburn', 'Sodbrennen') },
  { value: 'pain', label: L('Боли', 'Pain', 'Schmerzen') },
  { value: 'heaviness', label: L('Тяжесть после еды', 'Heaviness after meals', 'Völlegefühl nach dem Essen') },
  { value: 'bloating', label: L('Вздутие', 'Bloating', 'Blähungen') },
  { value: 'belching', label: L('Отрыжка', 'Belching', 'Aufstoßen') },
  { value: 'nausea', label: L('Тошнота', 'Nausea', 'Übelkeit') },
  { value: 'gastritis', label: L('Гастрит', 'Gastritis', 'Gastritis') },
  { value: 'ulcer', label: L('Язва', 'Ulcer', 'Geschwür') },
];

const stool: QOption[] = [
  { value: 'regular', label: L('Регулярный, каждый день', 'Regular, daily', 'Regelmäßig, täglich'), none: true },
  { value: 'constipation', label: L('Запоры', 'Constipation', 'Verstopfung') },
  { value: 'diarrhea', label: L('Склонность к поносу', 'Tendency to diarrhea', 'Neigung zu Durchfall') },
  { value: 'unstable', label: L('Нестабильный', 'Irregular', 'Unregelmäßig') },
];

const constipationEvery: QOption[] = [
  { value: '2', label: L('Раз в 2 дня', 'Every 2 days', 'Alle 2 Tage') },
  { value: '3', label: L('Раз в 3 дня', 'Every 3 days', 'Alle 3 Tage') },
  { value: '4_5', label: L('Раз в 4–5 дней', 'Every 4–5 days', 'Alle 4–5 Tage') },
  { value: 'gt5', label: L('Реже', 'Less often', 'Seltener') },
];

const joints: QOption[] = [
  { value: 'knees', label: L('Колени', 'Knees', 'Knie') },
  { value: 'hips', label: L('Тазобедренные', 'Hips', 'Hüften') },
  { value: 'shoulders', label: L('Плечи', 'Shoulders', 'Schultern') },
  { value: 'elbows', label: L('Локти', 'Elbows', 'Ellenbogen') },
  { value: 'hands', label: L('Кисти, пальцы', 'Hands, fingers', 'Hände, Finger') },
  { value: 'ankles', label: L('Голеностопы', 'Ankles', 'Sprunggelenke') },
  { value: 'feet', label: L('Стопы', 'Feet', 'Füße') },
];

const allergyFreq: QOption[] = [
  { value: 'seasonal', label: L('Сезонно', 'Seasonal', 'Saisonal') },
  { value: 'sometimes', label: L('Время от времени', 'From time to time', 'Ab und zu') },
  { value: 'constant', label: L('Постоянно', 'Constantly', 'Ständig') },
];

const allergySolveAdult: QOption[] = [
  { value: 'nothing', label: L('Ничего не принимаю', 'Nothing', 'Nichts') },
  { value: 'antihistamines', label: L('Антигистаминные', 'Antihistamines', 'Antihistaminika') },
  { value: 'sprays', label: L('Капли, спреи', 'Drops, sprays', 'Tropfen, Sprays') },
  { value: 'hormonal', label: L('Гормональные', 'Hormonal', 'Hormonell') },
  { value: 'avoid', label: L('Избегаю аллерген', 'Avoid the allergen', 'Allergen meiden') },
];

const allergySolveChild: QOption[] = [
  { value: 'nothing', label: L('Ничего не даём', 'Nothing', 'Nichts') },
  { value: 'antihistamines', label: L('Антигистаминные', 'Antihistamines', 'Antihistaminika') },
  { value: 'ointments', label: L('Мази, кремы', 'Ointments, creams', 'Salben, Cremes') },
  { value: 'diet', label: L('Диета', 'Diet', 'Diät') },
  { value: 'avoid', label: L('Избегаем аллерген', 'Avoid the allergen', 'Allergen meiden') },
];

const detailsPh = L('Если хотите, уточните', 'Add details if you like', 'Bei Bedarf ergänzen');

// Helpers to build common fields
const num = (id: string, label: L, unit: L, min: number, max: number): QField => ({
  id, kind: 'number', label, unit, min, max,
});
const cond = (id: string, label: L, hint?: L): QField => ({ id, kind: 'single', label, hint, options: yesNo });
const ifYes = (id: string) => ({ id, in: [YES] });
const ifNotNo = (id: string) => ({ id, notIn: [NO] });
const note = (id: string, parent: string, label = L('Комментарий', 'Comment', 'Kommentar'), placeholder = detailsPh): QField => ({
  id, kind: 'text', label, placeholder, showIf: ifYes(parent),
});

// ---------- WOMAN ----------

export const womanQuick: QSection[] = [
  {
    id: 'about',
    title: L('О вас', 'About you', 'Über Sie'),
    icon: 'user',
    fields: [
      { id: 'name', kind: 'text', label: L('Имя', 'Name', 'Vorname'), required: true },
      num('age', L('Возраст', 'Age', 'Alter'), L('лет', 'yrs', 'J.'), 14, 110),
      num('weight', L('Вес', 'Weight', 'Gewicht'), L('кг', 'kg', 'kg'), 30, 250),
      num('height', L('Рост', 'Height', 'Größe'), L('см', 'cm', 'cm'), 120, 220),
      { id: 'water', kind: 'single', label: L('Сколько чистой воды в день выпиваете?', 'How much plain water do you drink a day?', 'Wie viel reines Wasser trinken Sie täglich?'), options: waterAdult },
      waterExact,
    ],
  },
  {
    id: 'head_pressure',
    title: L('Голова и давление', 'Head and blood pressure', 'Kopf und Blutdruck'),
    icon: 'brain',
    fields: [
      { id: 'headaches', kind: 'single', label: L('Головные боли', 'Headaches', 'Kopfschmerzen'), options: headacheFreq },
      {
        id: 'bp', kind: 'single', label: L('Давление', 'Blood pressure', 'Blutdruck'),
        options: [
          { value: NO, label: L('Нормальное', 'Normal', 'Normal'), none: true },
          { value: 'high', label: L('Высокое', 'High', 'Hoch') },
          { value: 'low', label: L('Низкое', 'Low', 'Niedrig') },
        ],
      },
      { id: 'bp_normal', kind: 'text', label: L('Какое давление для вас нормальное?', 'What blood pressure is normal for you?', 'Welcher Blutdruck ist für Sie normal?'), placeholder: L('например, 120/80', 'e.g. 120/80', 'z. B. 120/80') },
      { id: 'bp_problem', kind: 'text', label: L('Какое давление для вас проблемное?', 'What blood pressure is a problem for you?', 'Welcher Blutdruck ist für Sie problematisch?'), placeholder: L('например, 150/100 или 90/60', 'e.g. 150/100 or 90/60', 'z. B. 150/100 oder 90/60') },
      {
        id: 'bp_pills', kind: 'single', label: L('Таблетки от давления', 'Blood pressure pills', 'Blutdrucktabletten'),
        options: [
          { value: NO, label: L('Не принимаю', 'None', 'Keine'), none: true },
          { value: 'sometimes', label: L('Периодически', 'Occasionally', 'Gelegentlich') },
          { value: 'constant', label: L('Постоянно', 'Constantly', 'Dauerhaft') },
        ],
      },
      { id: 'bp_pills_names', kind: 'text', label: L('Какие таблетки?', 'Which pills?', 'Welche Tabletten?'), placeholder: detailsPh, showIf: ifNotNo('bp_pills') },
    ],
  },
  {
    id: 'nerves',
    title: L('Нервная система', 'Nervous system', 'Nervensystem'),
    icon: 'zap',
    fields: [
      {
        id: 'nervousness', kind: 'single', label: L('Необоснованная нервозность', 'Unexplained nervousness', 'Unbegründete Nervosität'),
        options: [
          { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
          { value: 'pms', label: L('Перед месячными', 'Before periods', 'Vor der Periode') },
          { value: 'constant', label: L('Постоянно', 'Constantly', 'Ständig') },
        ],
      },
      cond('depression', L('Депрессия', 'Depression', 'Depression')),
      { id: 'depression_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: since, showIf: ifYes('depression') },
      { id: 'depression_treatment', kind: 'single', label: L('Лечение', 'Treatment', 'Behandlung'), options: treatment, showIf: ifYes('depression') },
      note('depression_note', 'depression', L('Чем лечились?', 'What treatment?', 'Welche Behandlung?')),
    ],
  },
  {
    id: 'thyroid',
    title: L('Щитовидная железа', 'Thyroid', 'Schilddrüse'),
    icon: 'shield',
    fields: [
      cond('thyroid', L('Есть проблемы со щитовидной железой?', 'Any thyroid problems?', 'Probleme mit der Schilddrüse?')),
      {
        id: 'thyroid_what', kind: 'multi', label: L('Что именно?', 'What exactly?', 'Was genau?'), showIf: ifYes('thyroid'),
        options: [
          { value: 'cysts', label: L('Кисты', 'Cysts', 'Zysten') },
          { value: 'nodules', label: L('Узелки', 'Nodules', 'Knoten') },
          { value: 'enlarged', label: L('Увеличена', 'Enlarged', 'Vergrößert') },
          { value: 'hypo', label: L('Гипотиреоз', 'Hypothyroidism', 'Unterfunktion') },
          { value: 'hyper', label: L('Гипертиреоз', 'Hyperthyroidism', 'Überfunktion') },
          { value: 'hashimoto', label: L('Хашимото / АИТ', 'Hashimoto', 'Hashimoto') },
        ],
      },
      { id: 'thyroid_treatment', kind: 'single', label: L('Лечение', 'Treatment', 'Behandlung'), options: treatment, showIf: ifYes('thyroid') },
      note('thyroid_note', 'thyroid', L('Какие препараты?', 'Which medication?', 'Welche Medikamente?')),
      cond('neck_discomfort', L('Дискомфорт при облегающей одежде на шее', 'Discomfort with tight clothing around the neck', 'Unbehagen bei enger Kleidung am Hals'), L('водолазки, шарфы, цепочки', 'turtlenecks, scarves, necklaces', 'Rollkragen, Schals, Ketten')),
    ],
  },
  {
    id: 'digestion',
    title: L('Пищеварение', 'Digestion', 'Verdauung'),
    icon: 'activity',
    fields: [
      cond('pancreas', L('Проблемы с поджелудочной', 'Pancreas problems', 'Probleme mit der Bauchspeicheldrüse')),
      note('pancreas_note', 'pancreas', L('Что беспокоит?', 'What bothers you?', 'Was stört Sie?'), L('например, панкреатит, боли в левом боку', 'e.g. pancreatitis, pain on the left side', 'z. B. Pankreatitis, Schmerzen links')),
      { id: 'stomach', kind: 'multi', label: L('Желудок', 'Stomach', 'Magen'), options: stomach },
      { id: 'stool', kind: 'single', label: L('Стул', 'Bowel movements', 'Stuhlgang'), options: stool },
      { id: 'constipation_every', kind: 'single', label: L('Как часто стул при запорах?', 'How often when constipated?', 'Wie oft bei Verstopfung?'), options: constipationEvery, showIf: { id: 'stool', in: ['constipation', 'unstable'] } },
    ],
  },
  {
    id: 'veins',
    title: L('Вены', 'Veins', 'Venen'),
    icon: 'droplets',
    fields: [
      cond('hemorrhoids', L('Геморрой', 'Hemorrhoids', 'Hämorrhoiden')),
      {
        id: 'hemorrhoids_freq', kind: 'single', label: L('Как часто воспаляется?', 'How often does it flare up?', 'Wie oft entzündet?'), showIf: ifYes('hemorrhoids'),
        options: [
          { value: 'rare', label: L('Редко', 'Rarely', 'Selten') },
          { value: 'few_year', label: L('Несколько раз в год', 'A few times a year', 'Mehrmals im Jahr') },
          { value: 'monthly', label: L('Каждый месяц', 'Monthly', 'Monatlich') },
          { value: 'constant', label: L('Постоянно', 'Constantly', 'Ständig') },
        ],
      },
      {
        id: 'varicose', kind: 'multi', label: L('Варикоз', 'Varicose veins', 'Krampfadern'),
        options: [
          { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
          { value: 'spider', label: L('Сосудистые звёздочки', 'Spider veins', 'Besenreiser') },
          { value: 'visible', label: L('Выступающие вены', 'Bulging veins', 'Hervortretende Venen') },
          { value: 'heavy', label: L('Тяжесть в ногах', 'Heavy legs', 'Schwere Beine') },
          { value: 'swelling', label: L('Отёки', 'Swelling', 'Schwellungen') },
        ],
      },
    ],
  },
  {
    id: 'gyn',
    title: L('Гинекология', 'Gynecology', 'Gynäkologie'),
    icon: 'flower',
    fields: [
      {
        id: 'period_pain', kind: 'single', label: L('Болезненные месячные', 'Painful periods', 'Schmerzhafte Periode'),
        options: [
          { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
          { value: 'moderate', label: L('Умеренно', 'Moderately', 'Mäßig') },
          { value: 'strong', label: L('Сильно', 'Severely', 'Stark') },
          { value: 'no_periods', label: L('Месячных нет (менопауза)', 'No periods (menopause)', 'Keine Periode (Menopause)') },
        ],
      },
      {
        id: 'period_days', kind: 'single', label: L('Сколько дней длятся?', 'How many days do they last?', 'Wie viele Tage dauert sie?'), showIf: { id: 'period_pain', notIn: ['no_periods'] },
        options: [
          { value: '1_3', label: L('1–3 дня', '1–3 days', '1–3 Tage') },
          { value: '4_5', label: L('4–5 дней', '4–5 days', '4–5 Tage') },
          { value: '6_7', label: L('6–7 дней', '6–7 days', '6–7 Tage') },
          { value: 'gt7', label: L('Больше 7 дней', 'More than 7 days', 'Mehr als 7 Tage') },
        ],
      },
      {
        id: 'gyn_growths', kind: 'multi', label: L('Кисты, миомы, полипы', 'Cysts, fibroids, polyps', 'Zysten, Myome, Polypen'),
        options: [
          { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
          { value: 'cysts', label: L('Кисты', 'Cysts', 'Zysten') },
          { value: 'fibroids', label: L('Миомы', 'Fibroids', 'Myome') },
          { value: 'polyps', label: L('Полипы', 'Polyps', 'Polypen') },
        ],
      },
      { id: 'gyn_growths_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: since, showIf: ifNotNo('gyn_growths') },
      cond('hormonal', L('Гормональное лечение', 'Hormone therapy', 'Hormonbehandlung')),
      { id: 'hormonal_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: since, showIf: ifYes('hormonal') },
      cond('contraceptives', L('Противозачаточные таблетки', 'Contraceptive pills', 'Antibabypille')),
      { id: 'contraceptives_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: since, showIf: ifYes('contraceptives') },
    ],
  },
  {
    id: 'colds',
    title: L('Простудные, частые, хронические заболевания', 'Colds, frequent and chronic infections', 'Erkältungen, häufige und chronische Infekte'),
    icon: 'thermometer',
    fields: [
      commonCold(commonColdAdult),
      { id: 'otitis', kind: 'single', compact: true, label: L('Отит', 'Otitis (ear infection)', 'Mittelohrentzündung'), options: coldFreqAdult },
      { id: 'otitis_since', kind: 'single', label: L('Хронический — как давно?', 'Chronic — since when?', 'Chronisch — seit wann?'), options: since, showIf: { id: 'otitis', in: ['chronic'] } },
      { id: 'sinusitis', kind: 'single', compact: true, label: L('Гайморит', 'Sinusitis', 'Nebenhöhlenentzündung'), options: coldFreqAdult },
      { id: 'sinusitis_since', kind: 'single', label: L('Хронический — как давно?', 'Chronic — since when?', 'Chronisch — seit wann?'), options: since, showIf: { id: 'sinusitis', in: ['chronic'] } },
      { id: 'bronchitis', kind: 'single', compact: true, label: L('Бронхит', 'Bronchitis', 'Bronchitis'), options: coldFreqAdult },
      { id: 'bronchitis_since', kind: 'single', label: L('Хронический — как давно?', 'Chronic — since when?', 'Chronisch — seit wann?'), options: since, showIf: { id: 'bronchitis', in: ['chronic'] } },
      { id: 'tonsillitis', kind: 'single', compact: true, label: L('Ангина', 'Tonsillitis', 'Angina'), options: coldFreqAdult },
      { id: 'tonsillitis_since', kind: 'single', label: L('Хронический — как давно?', 'Chronic — since when?', 'Chronisch — seit wann?'), options: since, showIf: { id: 'tonsillitis', in: ['chronic'] } },
    ],
  },
  {
    id: 'joints_spine',
    title: L('Суставы и позвоночник', 'Joints and spine', 'Gelenke und Wirbelsäule'),
    icon: 'bone',
    fields: [
      cond('joints', L('Болят суставы', 'Joint pain', 'Gelenkschmerzen')),
      { id: 'joints_where', kind: 'multi', label: L('Какие именно?', 'Which ones?', 'Welche?'), options: joints, showIf: ifYes('joints') },
      { id: 'joints_since', kind: 'single', label: L('Как давно болят?', 'Since when?', 'Seit wann?'), options: since, showIf: ifYes('joints') },
      {
        id: 'joints_when', kind: 'single', label: L('Когда болят?', 'When do they hurt?', 'Wann schmerzen sie?'), showIf: ifYes('joints'),
        options: [
          { value: 'constant', label: L('Постоянно', 'Constantly', 'Ständig') },
          { value: 'weather', label: L('На смену погоды', 'When the weather changes', 'Bei Wetterwechsel') },
          { value: 'load', label: L('После нагрузки', 'After exertion', 'Nach Belastung') },
        ],
      },
      {
        id: 'spine', kind: 'multi', label: L('Позвоночник', 'Spine', 'Wirbelsäule'),
        options: [
          { value: NO, label: L('Нет проблем', 'No problems', 'Keine Beschwerden'), none: true },
          { value: 'protrusions', label: L('Протрузии', 'Protrusions', 'Protrusionen') },
          { value: 'displacement', label: L('Смещения', 'Displacements', 'Verschiebungen') },
          { value: 'hernia', label: L('Грыжи', 'Herniated discs', 'Bandscheibenvorfälle') },
          { value: 'pain', label: L('Боль', 'Pain', 'Schmerzen') },
        ],
      },
      {
        id: 'spine_where', kind: 'multi', label: L('В каком отделе?', 'Which part?', 'Welcher Abschnitt?'), showIf: ifNotNo('spine'),
        options: [
          { value: 'cervical', label: L('Шейный', 'Neck', 'Halswirbelsäule') },
          { value: 'thoracic', label: L('Грудной', 'Upper back', 'Brustwirbelsäule') },
          { value: 'lumbar', label: L('Поясничный', 'Lower back', 'Lendenwirbelsäule') },
        ],
      },
    ],
  },
  {
    id: 'allergy_stones',
    title: L('Аллергия, камни, операции', 'Allergy, stones, surgeries', 'Allergie, Steine, Operationen'),
    icon: 'alert',
    fields: [
      cond('allergy', L('Аллергия', 'Allergy', 'Allergie')),
      { id: 'allergy_freq', kind: 'single', label: L('Как часто?', 'How often?', 'Wie oft?'), options: allergyFreq, showIf: ifYes('allergy') },
      { id: 'allergy_solve', kind: 'multi', label: L('Чем решаете вопрос?', 'How do you deal with it?', 'Wie behandeln Sie sie?'), options: allergySolveAdult, showIf: ifYes('allergy') },
      note('allergy_note', 'allergy', L('На что аллергия?', 'Allergic to what?', 'Worauf allergisch?'), L('например, пыльца, кошки, лекарства', 'e.g. pollen, cats, medication', 'z. B. Pollen, Katzen, Medikamente')),
      cond('gallstones', L('Камни в желчном пузыре', 'Gallstones', 'Gallensteine')),
      { id: 'gallstones_info', kind: 'text', required: true, label: L('Количество и размеры', 'Number and size', 'Anzahl und Größe'), placeholder: L('например, 2 камня по 5 мм', 'e.g. 2 stones, 5 mm each', 'z. B. 2 Steine à 5 mm'), showIf: ifYes('gallstones') },
      cond('kidneystones', L('Камни в почках', 'Kidney stones', 'Nierensteine')),
      { id: 'kidneystones_info', kind: 'text', required: true, label: L('Количество и размеры', 'Number and size', 'Anzahl und Größe'), placeholder: L('например, 1 камень 4 мм в левой почке', 'e.g. 1 stone, 4 mm, left kidney', 'z. B. 1 Stein, 4 mm, linke Niere'), showIf: ifYes('kidneystones') },
      cond('surgeries', L('Операции', 'Surgeries', 'Operationen')),
      { id: 'surgeries_info', kind: 'text', label: L('Какие и когда?', 'Which and when?', 'Welche und wann?'), placeholder: L('например, удаление желчного, 2019', 'e.g. gallbladder removal, 2019', 'z. B. Gallenblasenentfernung, 2019'), showIf: ifYes('surgeries') },
    ],
  },
  {
    id: 'wellbeing',
    title: L('Сон, энергия, волосы', 'Sleep, energy, hair', 'Schlaf, Energie, Haare'),
    icon: 'moon',
    fields: [
      {
        id: 'sleep', kind: 'multi', label: L('Сон', 'Sleep', 'Schlaf'),
        options: [
          { value: NO, label: L('Сплю хорошо', 'I sleep well', 'Ich schlafe gut'), none: true },
          { value: 'falling_asleep', label: L('Трудно уснуть', 'Hard to fall asleep', 'Schwer einzuschlafen') },
          { value: 'waking', label: L('Просыпаюсь ночью', 'Wake up at night', 'Wache nachts auf') },
          { value: 'early', label: L('Рано просыпаюсь', 'Wake up too early', 'Wache zu früh auf') },
          { value: 'unrested', label: L('Не высыпаюсь', 'Wake up tired', 'Nicht ausgeschlafen') },
        ],
      },
      {
        id: 'energy', kind: 'multi', label: L('Энергия', 'Energy', 'Energie'),
        options: [
          { value: NO, label: L('Энергии достаточно', 'Enough energy', 'Genug Energie'), none: true },
          { value: 'sleepiness', label: L('Сонливость', 'Sleepiness', 'Schläfrigkeit') },
          { value: 'lethargy', label: L('Вялость', 'Lethargy', 'Antriebslosigkeit') },
          { value: 'exhaustion', label: L('Упадок сил', 'Exhaustion', 'Erschöpfung') },
        ],
      },
      {
        id: 'hair', kind: 'multi', label: L('Волосы', 'Hair', 'Haare'),
        options: [
          { value: NO, label: L('Без проблем', 'No problems', 'Keine Probleme'), none: true },
          { value: 'loss', label: L('Выпадают', 'Hair loss', 'Haarausfall') },
          { value: 'dry', label: L('Сухие, ломкие', 'Dry, brittle', 'Trocken, brüchig') },
          { value: 'oily', label: L('Быстро жирнятся', 'Get oily fast', 'Schnell fettig') },
          { value: 'thin', label: L('Тонкие, редкие', 'Thin', 'Dünn') },
          { value: 'grey', label: L('Ранняя седина', 'Early greying', 'Früh ergraut') },
        ],
      },
    ],
  },
  {
    id: 'main',
    title: L('Главное', 'Most important', 'Das Wichtigste'),
    icon: 'heart',
    fields: [
      { id: 'main_concern', kind: 'textarea', required: true, label: L('Что вас больше всего беспокоит на данный момент?', 'What concerns you most right now?', 'Was beschäftigt Sie im Moment am meisten?'), placeholder: L('Опишите своими словами', 'Describe in your own words', 'Beschreiben Sie es mit eigenen Worten') },
    ],
  },
];

// ---------- MAN ----------
// Built from the woman questionnaire: same questions where they coincide,
// no gynecology and hair, plus prostatitis / pyelonephritis, masculine wording.

const treatmentMan: QOption[] = [
  { value: 'none', label: L('Не лечился', 'Not treated', 'Nicht behandelt') },
  { value: 'past', label: L('Лечился раньше', 'Treated in the past', 'Früher behandelt') },
  { value: 'now', label: L('Лечусь сейчас', 'Currently treated', 'Derzeit in Behandlung') },
];

const W = (id: string) => womanQuick.find((s) => s.id === id)!;
const withTreatmentMan = (fields: QField[]) =>
  fields.map((f) => (f.options === treatment ? { ...f, options: treatmentMan } : f));
const withNote = (fields: QField[], id: string, label: L) =>
  fields.map((f) => (f.id === id ? { ...f, label } : f));

export const manQuick: QSection[] = [
  W('about'),
  W('head_pressure'),
  {
    ...W('nerves'),
    fields: withNote(withTreatmentMan(W('nerves').fields.map((f) =>
      f.id === 'nervousness' ? { ...f, options: yesNo } : f,
    )), 'depression_note', L('Чем лечились?', 'What treatment?', 'Welche Behandlung?')),
  },
  { ...W('thyroid'), fields: withTreatmentMan(W('thyroid').fields) },
  W('digestion'),
  W('veins'),
  {
    id: 'urology',
    title: L('Простата и почки', 'Prostate and kidneys', 'Prostata und Nieren'),
    icon: 'shield',
    fields: [
      cond('prostatitis', L('Простатит', 'Prostatitis', 'Prostatitis')),
      { id: 'prostatitis_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: since, showIf: ifYes('prostatitis') },
      { id: 'prostatitis_treatment', kind: 'single', label: L('Лечение', 'Treatment', 'Behandlung'), options: treatmentMan, showIf: ifYes('prostatitis') },
      note('prostatitis_note', 'prostatitis', L('Чем лечились?', 'What treatment?', 'Welche Behandlung?')),
      cond('pyelonephritis', L('Пиелонефрит', 'Pyelonephritis', 'Nierenbeckenentzündung')),
      { id: 'pyelonephritis_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: since, showIf: ifYes('pyelonephritis') },
      { id: 'pyelonephritis_treatment', kind: 'single', label: L('Лечение', 'Treatment', 'Behandlung'), options: treatmentMan, showIf: ifYes('pyelonephritis') },
      note('pyelonephritis_note', 'pyelonephritis', L('Чем лечились?', 'What treatment?', 'Welche Behandlung?')),
    ],
  },
  {
    ...W('colds'),
    fields: W('colds').fields.filter((f) => !f.showIf),
  },
  W('joints_spine'),
  W('allergy_stones'),
  {
    ...W('wellbeing'),
    title: L('Сон и энергия', 'Sleep and energy', 'Schlaf und Energie'),
    fields: W('wellbeing').fields.filter((f) => f.id !== 'hair'),
  },
  W('main'),
];

// ---------- CHILD ----------

export const childQuick: QSection[] = [
  {
    id: 'about',
    title: L('О ребёнке', 'About the child', 'Über das Kind'),
    icon: 'user',
    fields: [
      { id: 'name', kind: 'text', label: L('Имя ребёнка', "Child's name", 'Name des Kindes'), required: true },
      { ...num('age', L('Возраст', 'Age', 'Alter'), L('лет', 'yrs', 'J.'), 0, 12), hint: L('до 12 лет; младше года — например, 0,5', 'up to 12; under one year — e.g. 0.5', 'bis 12; unter einem Jahr — z. B. 0,5') },
      num('height', L('Рост', 'Height', 'Größe'), L('см', 'cm', 'cm'), 50, 200),
      num('weight', L('Вес', 'Weight', 'Gewicht'), L('кг', 'kg', 'kg'), 5, 150),
      { id: 'water', kind: 'single', label: L('Сколько чистой воды в день выпивает?', 'How much plain water does the child drink a day?', 'Wie viel reines Wasser trinkt das Kind täglich?'), options: waterChild },
      waterExact,
    ],
  },
  {
    id: 'wellbeing',
    title: L('Самочувствие', 'Wellbeing', 'Befinden'),
    icon: 'brain',
    fields: [
      { id: 'headaches', kind: 'single', label: L('Головные боли', 'Headaches', 'Kopfschmerzen'), options: headacheFreq },
      {
        id: 'nervousness', kind: 'multi', label: L('Плаксивость, нервозность', 'Tearfulness, nervousness', 'Weinerlichkeit, Nervosität'),
        options: [
          { value: NO, label: L('Нет', 'No', 'Nein'), none: true },
          { value: 'tearful', label: L('Плаксивость', 'Tearfulness', 'Weinerlichkeit') },
          { value: 'nervous', label: L('Нервозность', 'Nervousness', 'Nervosität') },
          { value: 'tantrums', label: L('Капризы, истерики', 'Tantrums', 'Wutanfälle') },
          { value: 'hyperactive', label: L('Гиперактивность', 'Hyperactivity', 'Hyperaktivität') },
        ],
      },
    ],
  },
  {
    id: 'digestion',
    title: L('Пищеварение', 'Digestion', 'Verdauung'),
    icon: 'activity',
    fields: [
      { id: 'stomach', kind: 'multi', label: L('Желудок', 'Stomach', 'Magen'), options: stomach.filter((o) => !['gastritis', 'ulcer'].includes(o.value)) },
      { id: 'stool', kind: 'single', label: L('Стул', 'Bowel movements', 'Stuhlgang'), options: stool },
      { id: 'constipation_every', kind: 'single', label: L('Как часто стул при запорах?', 'How often when constipated?', 'Wie oft bei Verstopfung?'), options: constipationEvery, showIf: { id: 'stool', in: ['constipation', 'unstable'] } },
    ],
  },
  {
    id: 'colds',
    title: L('Частые простудные заболевания (как часто за год)', 'Frequent colds and infections (how often a year)', 'Häufige Erkältungskrankheiten (wie oft im Jahr)'),
    icon: 'thermometer',
    fields: [
      commonCold(commonColdChild),
      { id: 'otitis', kind: 'single', compact: true, label: L('Отит', 'Otitis (ear infection)', 'Mittelohrentzündung'), options: coldFreqChild },
      { id: 'sinusitis', kind: 'single', compact: true, label: L('Гайморит', 'Sinusitis', 'Nebenhöhlenentzündung'), options: coldFreqChild },
      { id: 'bronchitis', kind: 'single', compact: true, label: L('Бронхит', 'Bronchitis', 'Bronchitis'), options: coldFreqChild },
      { id: 'tonsillitis', kind: 'single', compact: true, label: L('Ангина', 'Tonsillitis', 'Angina'), options: coldFreqChild },
    ],
  },
  {
    id: 'other',
    title: L('Суставы, аллергия, операции', 'Joints, allergy, surgeries', 'Gelenke, Allergie, Operationen'),
    icon: 'bone',
    fields: [
      cond('joints', L('Болят суставы', 'Joint pain', 'Gelenkschmerzen')),
      { id: 'joints_where', kind: 'multi', label: L('Какие именно?', 'Which ones?', 'Welche?'), options: joints, showIf: ifYes('joints') },
      cond('allergy', L('Аллергия', 'Allergy', 'Allergie')),
      { id: 'allergy_since', kind: 'single', label: L('Как давно?', 'Since when?', 'Seit wann?'), options: [{ value: 'birth', label: L('С рождения', 'Since birth', 'Seit Geburt') }, ...since], showIf: ifYes('allergy') },
      { id: 'allergy_solve', kind: 'multi', label: L('Чем решаете?', 'How do you deal with it?', 'Wie behandeln Sie sie?'), options: allergySolveChild, showIf: ifYes('allergy') },
      note('allergy_note', 'allergy', L('На что аллергия?', 'Allergic to what?', 'Worauf allergisch?'), L('например, цитрусы, пыльца, молоко', 'e.g. citrus, pollen, milk', 'z. B. Zitrusfrüchte, Pollen, Milch')),
      cond('surgeries', L('Операции', 'Surgeries', 'Operationen')),
      { id: 'surgeries_info', kind: 'text', label: L('Какие и когда?', 'Which and when?', 'Welche und wann?'), placeholder: L('например, удаление аденоидов, 2023', 'e.g. adenoid removal, 2023', 'z. B. Polypenentfernung, 2023'), showIf: ifYes('surgeries') },
    ],
  },
  {
    id: 'main',
    title: L('Главное', 'Most important', 'Das Wichtigste'),
    icon: 'heart',
    fields: [
      { id: 'main_concern', kind: 'textarea', required: true, label: L('Что больше всего беспокоит на данный момент?', 'What concerns you most right now?', 'Was bereitet Ihnen im Moment die meisten Sorgen?'), placeholder: L('Опишите своими словами', 'Describe in your own words', 'Beschreiben Sie es mit eigenen Worten') },
    ],
  },
];

export const getQuickSchema = (type: string): QSection[] | null => {
  if (type === 'woman') return womanQuick;
  if (type === 'child') return childQuick;
  if (type === 'man') return manQuick;
  return null;
};

// ---------- Logic ----------

const allFields = (schema: QSection[]) => schema.flatMap((s) => s.fields);

export const hasAnswer = (v: FormData[string] | undefined): boolean =>
  Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== '';

export const isRequired = (f: QField) =>
  f.required ?? (f.kind === 'single' || f.kind === 'multi' || f.kind === 'number');

export const isVisible = (f: QField, data: FormData, byId: Map<string, QField>): boolean => {
  if (!f.showIf) return true;
  const parent = byId.get(f.showIf.id);
  if (parent && !isVisible(parent, data, byId)) return false;
  const v = data[f.showIf.id];
  if (!hasAnswer(v)) return false;
  const values = Array.isArray(v) ? v : [v as string];
  if (f.showIf.in) return values.some((x) => f.showIf!.in!.includes(x));
  if (f.showIf.notIn) return values.some((x) => !f.showIf!.notIn!.includes(x));
  return true;
};

export const fieldIndex = (schema: QSection[]) => new Map(allFields(schema).map((f) => [f.id, f]));

/** Remove answers of fields that are no longer visible. */
export const pruneHidden = (schema: QSection[], data: FormData): FormData => {
  const byId = fieldIndex(schema);
  const next: FormData = { ...data };
  for (const f of byId.values()) {
    if (f.id in next && !isVisible(f, next, byId)) delete next[f.id];
  }
  return next;
};

export const progress = (schema: QSection[], data: FormData) => {
  const byId = fieldIndex(schema);
  const req = allFields(schema).filter((f) => isRequired(f) && isVisible(f, data, byId));
  return { done: req.filter((f) => hasAnswer(data[f.id])).length, total: req.length };
};

/** "All fine" for a section: answer every unanswered visible question that has a "no complaints" option. */
export const allClearPatch = (section: QSection, data: FormData): FormData => {
  const patch: FormData = {};
  for (const f of section.fields) {
    if (f.showIf || hasAnswer(data[f.id])) continue;
    const none = f.options?.find((o) => o.none);
    if (!none) continue;
    patch[f.id] = f.kind === 'multi' ? [none.value] : none.value;
  }
  return patch;
};

const msg = {
  required: L('Выберите ответ', 'Please choose an answer', 'Bitte wählen Sie eine Antwort'),
  requiredText: L('Заполните это поле', 'Please fill in this field', 'Bitte füllen Sie dieses Feld aus'),
  range: (min: number, max: number) => L(`Введите число от ${min} до ${max}`, `Enter a number from ${min} to ${max}`, `Geben Sie eine Zahl von ${min} bis ${max} ein`),
};

export const validateQuick = (schema: QSection[], data: FormData, lang: Language): FormErrors => {
  const errors: FormErrors = {};
  const byId = fieldIndex(schema);
  for (const f of allFields(schema)) {
    if (!isVisible(f, data, byId)) continue;
    const v = data[f.id];
    if (!hasAnswer(v)) {
      if (isRequired(f)) {
        errors[f.id] = (f.kind === 'single' || f.kind === 'multi' ? msg.required : msg.requiredText)[lang];
      }
      continue;
    }
    if (f.kind === 'number') {
      const n = Number(String(v).replace(',', '.'));
      if (!Number.isFinite(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) {
        errors[f.id] = msg.range(f.min ?? 0, f.max ?? 999)[lang];
      }
    }
  }
  return errors;
};

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const formatAnswer = (f: QField, v: FormData[string], lang: Language): string => {
  if (f.kind === 'single' || f.kind === 'multi') {
    const values = Array.isArray(v) ? v : [v];
    return values.map((x) => f.options?.find((o) => o.value === x)?.label[lang] ?? x).join(', ');
  }
  const s = String(v).trim();
  return f.kind === 'number' && f.unit ? `${s} ${f.unit[lang]}` : s;
};

/** Telegram-HTML body of the questionnaire (without header and contacts). */
export const generateQuickBody = (schema: QSection[], data: FormData, lang: Language): string => {
  const byId = fieldIndex(schema);
  let out = '';
  for (const section of schema) {
    const lines: string[] = [];
    for (const f of section.fields) {
      const v = data[f.id];
      if (!isVisible(f, data, byId) || !hasAnswer(v)) continue;
      const answer = escapeHtml(formatAnswer(f, v, lang));
      const label = escapeHtml(f.label[lang].replace(/\?$/, ''));
      lines.push(f.showIf ? `   ↳ ${label}: <i>${answer}</i>` : `• ${label}: <i>${answer}</i>`);
    }
    if (lines.length) out += `\n<b>${escapeHtml(section.title[lang])}</b>\n${lines.join('\n')}\n`;
  }
  return out;
};
