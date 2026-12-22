import React, { useMemo, useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { Phone, ChevronDown } from 'lucide-react';
import { countryCodes, defaultCountryCode, type CountryCode } from '@/lib/country-codes';
import { contactTimeOptions, messengerKeys as orderedMessengers, type ContactData, type MessengerKey } from '@/lib/form-utils';
import { cn } from '@/lib/utils';
import { buildInternationalPhone } from '@/lib/phone-format';


export interface ContactSectionErrors {
  phone?: string;
  telegram?: string;
  whatsapp?: string;
  viber?: string;
  vk?: string;
  contact_method?: string;
}

interface ContactSectionProps {
  value: Pick<
    ContactData,
    'phone' | 'phoneCountryCode' | 'customDialCode' | 'telegram' | 'whatsapp' | 'viber' | 'vk' | 'preferredMessenger' | 'contactTime'
  >;
  errors: ContactSectionErrors;
  onChange: (patch: Partial<ContactData>) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  value: {
    phone = '',
    phoneCountryCode = defaultCountryCode,
    customDialCode: externalCustomDialCode,
    telegram = '',
    whatsapp = '',
    viber = '',
    vk = '',
    preferredMessenger,
    contactTime = [],
  },
  errors,
  onChange,
}) => {
  const { language, t } = useLanguage();
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [dialCodeInput, setDialCodeInput] = useState('');
  const [isEditingDialCode, setIsEditingDialCode] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dialCodeInputRef = useRef<HTMLInputElement>(null);

  const messengerLabels: Record<MessengerKey, string> = {
    telegram: t('telegram'),
    whatsapp: t('whatsapp'),
    viber: t('viber'),
    vk: t('vk'),
  };

  const isCustom = phoneCountryCode === 'CUSTOM';
  const selectedCountry = isCustom
    ? null
    : countryCodes.find((c) => c.code === phoneCountryCode) ||
      countryCodes.find((c) => c.code === defaultCountryCode)!;
  const currentDialCode = isCustom ? externalCustomDialCode || '' : selectedCountry?.dialCode || '+49';

  const filteredCountries = countrySearch.trim()
    ? countryCodes.filter((c) => {
        const search = countrySearch.toLowerCase();
        return (
          c.name[language].toLowerCase().includes(search) ||
          c.name.en.toLowerCase().includes(search) ||
          c.dialCode.includes(search) ||
          c.code.toLowerCase().includes(search)
        );
      })
    : countryCodes;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
        setCountrySearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isCountryDropdownOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isCountryDropdownOpen]);

  const handleCountrySelect = (country: CountryCode) => {
    onChange({ phoneCountryCode: country.code });
    setIsCountryDropdownOpen(false);
    setCountrySearch('');
    setIsEditingDialCode(false);

    if (phone.trim()) {
      const phoneWithoutCode = phone.replace(/^\+\d+\s*/, '').trim();
      onChange({ phone: phoneWithoutCode });
    }
  };

  const handleDialCodeInputChange = (value: string) => {
    const cleaned = value.replace(/[^0-9+]/g, '');
    const formatted = cleaned.startsWith('+') ? cleaned : cleaned ? `+${cleaned}` : '';
    setDialCodeInput(formatted);

    const match = countryCodes.find((c) => c.dialCode === formatted);
    if (match) {
      onChange({ phoneCountryCode: match.code });
      setIsEditingDialCode(false);
    }
  };

  const handleDialCodeBlur = () => {
    const value = dialCodeInput.trim();
    if (value && value !== '+') {
      const match = countryCodes.find((c) => c.dialCode === value);
      if (match) {
        onChange({ phoneCountryCode: match.code });
      } else {
        onChange({ phoneCountryCode: 'CUSTOM', customDialCode: value });
      }
    }
    setIsEditingDialCode(false);
  };

  const startEditingDialCode = () => {
    setDialCodeInput(currentDialCode);
    setIsEditingDialCode(true);
    setTimeout(() => dialCodeInputRef.current?.focus(), 50);
  };

  const handlePhoneChange = (v: string) => {
    const cleaned = v.replace(/^\+\d+\s*/, '');
    onChange({ phone: cleaned });
  };

  const getFullPhoneNumber = () => {
    if (!phone.trim()) return '';
    const e164 = buildInternationalPhone(currentDialCode, phone.trim());
    const national = e164.slice(currentDialCode.length);
    return national ? `${currentDialCode} ${national}` : e164;
  };

  const currentMessengerValue: Record<MessengerKey, string> = { telegram, whatsapp, viber, vk };

  const ui = {
    title: { ru: 'Контакты', en: 'Contacts', de: 'Kontakt' },
    sub: {
      ru: 'Телефон и один мессенджер — всё в одном блоке.',
      en: 'Your phone and one messenger — all in one place.',
      de: 'Telefon und ein Messenger — alles an einem Ort.',
    },
    phone: { ru: 'Телефон', en: 'Phone', de: 'Telefon' },
    messenger: { ru: 'Где вам удобно общаться?', en: 'Where do you prefer to chat?', de: 'Wo möchten Sie schreiben?' },
    samePhone: {
      ru: 'или оставьте пустым — напишем на номер телефона',
      en: 'or leave empty — we will message your phone number',
      de: 'oder leer lassen — wir schreiben an Ihre Telefonnummer',
    },
    vkHint: { ru: 'для ВКонтакте ссылка обязательна', en: 'a profile link is required for VK', de: 'für VKontakte ist ein Profillink nötig' },
    time: { ru: 'Когда удобно связаться?', en: 'When is a good time to contact you?', de: 'Wann passt es Ihnen am besten?' },
    optional: { ru: 'необязательно', en: 'optional', de: 'optional' },
  };
  const fieldPlaceholder: Record<MessengerKey, string> = {
    telegram: 'username',
    whatsapp: language === 'ru' ? 'Другой номер, если не этот' : language === 'de' ? 'Andere Nummer, falls abweichend' : 'Other number, if different',
    viber: language === 'ru' ? 'Другой номер, если не этот' : language === 'de' ? 'Andere Nummer, falls abweichend' : 'Other number, if different',
    vk: 'vk.com/… или id',
  };

  const selected = preferredMessenger;
  const toggleTime = (v: string) => {
    const next = contactTime.includes(v) ? contactTime.filter((x) => x !== v) : [...contactTime, v];
    onChange({ contactTime: next });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card-wellness !p-5 md:!p-7 space-y-6"
      data-section="contact"
    >
      <div>
        <h2 className="flex items-center gap-2.5 text-lg font-semibold text-medical-900 md:text-xl">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            <Phone className="h-5 w-5" aria-hidden />
          </span>
          {ui.title[language]}
        </h2>
        <p className="mt-2 text-[15px] text-medical-600">{ui.sub[language]}</p>
      </div>

      {/* Phone */}
      <div data-question-id="phone" data-error={errors.phone ? 'true' : undefined}>
        <label htmlFor="phone" className="mb-2 block text-base font-medium text-medical-900">
          {ui.phone[language]}
          <span className="text-destructive ml-0.5">*</span>
        </label>
        <div
          className={cn(
            'flex items-stretch rounded-lg border bg-white min-h-[52px] focus-within:ring-2 focus-within:ring-primary-500/25 focus-within:border-primary-500',
            errors.phone ? 'border-destructive' : 'border-medical-300',
          )}
        >
          <div className="relative shrink-0 flex" ref={dropdownRef}>
            {isEditingDialCode ? (
              <input
                ref={dialCodeInputRef}
                type="text"
                inputMode="tel"
                value={dialCodeInput}
                onChange={(e) => handleDialCodeInputChange(e.target.value)}
                onBlur={handleDialCodeBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleDialCodeBlur();
                }}
                className="!w-[84px] !rounded-none !rounded-l-lg !border-0 !bg-primary-50 px-3 text-base font-semibold !ring-0 !shadow-none"
                placeholder="+..."
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                onDoubleClick={startEditingDialCode}
                aria-expanded={isCountryDropdownOpen}
                className="flex items-center gap-1.5 rounded-l-lg bg-primary-50 px-3 text-base font-semibold text-medical-900 hover:bg-primary-100 focus:outline-none"
              >
                <span className="text-lg leading-none">{selectedCountry?.flag || '🌍'}</span>
                <span className="tabular-nums">{currentDialCode}</span>
                <ChevronDown className="h-4 w-4 text-medical-500" />
              </button>
            )}
            <span className="w-px self-stretch bg-medical-200" />

            {isCountryDropdownOpen && (
              <div className="absolute left-0 top-full z-50 mt-1 flex max-h-72 w-[min(100vw-2rem,20rem)] flex-col rounded-lg border border-medical-300 bg-white shadow-lg">
                <div className="sticky top-0 border-b border-medical-200 bg-white p-2">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder={language === 'ru' ? 'Страна или код…' : language === 'de' ? 'Land oder Vorwahl…' : 'Country or code…'}
                    className="w-full rounded-md border border-medical-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/25"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto">
                  {filteredCountries.length === 0 ? (
                    <div className="px-3 py-2 text-center text-sm text-medical-500">
                      {language === 'ru' ? 'Ничего не найдено' : language === 'de' ? 'Nichts gefunden' : 'Nothing found'}
                    </div>
                  ) : (
                    filteredCountries.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => handleCountrySelect(country)}
                        className={cn(
                          'flex min-h-[40px] w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-medical-50',
                          country.code === phoneCountryCode ? 'bg-primary-50 font-medium' : '',
                        )}
                      >
                        <span>{country.flag}</span>
                        <span className="flex-1 truncate">{country.name[language]}</span>
                        <span className="whitespace-nowrap tabular-nums text-medical-600">{country.dialCode}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <input
            type="tel"
            id="phone"
            inputMode="tel"
            autoComplete="tel-national"
            className="min-w-0 flex-1 !rounded-none !rounded-r-lg !border-0 !bg-transparent px-4 text-lg !ring-0 !shadow-none text-medical-900 placeholder:text-medical-400 focus:outline-none"
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            placeholder="151 2345 6789"
          />
        </div>
        {phone.trim() !== '' && !errors.phone && (
          <p className="mt-1.5 text-sm tabular-nums text-medical-500">{getFullPhoneNumber()}</p>
        )}
        {errors.phone && (
          <p className="error-message"><AlertCircleIcon />{errors.phone}</p>
        )}
      </div>

      {/* Messenger */}
      <div data-question-id="contact_method" data-error={errors.contact_method ? 'true' : undefined}>
        <p className="mb-2 text-base font-medium text-medical-900">
          {ui.messenger[language]}
          <span className="text-destructive ml-0.5">*</span>
        </p>
        <div
          role="radiogroup"
          aria-label={ui.messenger[language]}
          className={cn(
            'grid grid-cols-4 gap-1 rounded-xl p-1',
            errors.contact_method ? 'bg-destructive/10 ring-1 ring-destructive/40' : 'bg-medical-100',
          )}
        >
          {orderedMessengers.map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={selected === key}
              onClick={() => onChange({ preferredMessenger: key })}
              className={cn(
                'flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-lg px-1 py-2 text-[13px] font-semibold transition-all',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                selected === key ? 'bg-white text-medical-900 shadow-md ring-1 ring-primary-500/40' : 'text-medical-700 hover:bg-white/60',
              )}
            >
              <MessengerLogo kind={key} />
              {key === 'vk' ? (language === 'ru' ? 'ВК' : 'VK') : messengerLabels[key]}
            </button>
          ))}
        </div>
        {errors.contact_method && (
          <p className="error-message"><AlertCircleIcon />{errors.contact_method}</p>
        )}

        {selected && (
          <div className="mt-3 animate-fade-in" data-question-id={selected} data-error={errors[selected] ? 'true' : undefined}>
            <label htmlFor={`messenger-${selected}`} className="sr-only">{messengerLabels[selected]}</label>
            <div
              className={cn(
                'flex items-center rounded-lg border bg-white min-h-[52px] focus-within:ring-2 focus-within:ring-primary-500/25 focus-within:border-primary-500',
                errors[selected] ? 'border-destructive' : 'border-medical-300',
              )}
            >
              {selected === 'telegram' && <span className="pl-4 text-lg text-medical-500">@</span>}
              <input
                id={`messenger-${selected}`}
                type="text"
                value={selected === 'telegram' ? currentMessengerValue.telegram.replace(/^@/, '') : currentMessengerValue[selected]}
                onChange={(e) => onChange({ [selected]: selected === 'telegram' ? e.target.value.replace(/^@/, '') : e.target.value })}
                placeholder={fieldPlaceholder[selected]}
                className={cn('min-w-0 flex-1 !rounded-none !border-0 !bg-transparent pr-4 text-lg !ring-0 !shadow-none text-medical-900 placeholder:text-medical-400 focus:outline-none', selected === 'telegram' ? 'pl-1' : 'pl-4')}
                autoComplete="off"
                autoCapitalize="off"
              />
            </div>
            {errors[selected] ? (
              <p className="error-message"><AlertCircleIcon />{errors[selected]}</p>
            ) : (
              <p className="mt-1.5 text-sm text-medical-500">
                {selected === 'vk' ? ui.vkHint[language] : ui.samePhone[language]}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Contact time */}
      <div>
        <p className="mb-2 text-base font-medium text-medical-900">
          {ui.time[language]} <span className="text-sm font-normal text-medical-500">· {ui.optional[language]}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {contactTimeOptions.map((o) => {
            const on = contactTime.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggleTime(o.value)}
                className={cn(
                  'min-h-[44px] rounded-full border px-5 py-2 text-[15px] transition-colors',
                  on ? 'border-primary-600 bg-primary-600 text-white shadow-sm' : 'border-medical-300 bg-white text-medical-800 hover:border-primary-400 hover:bg-primary-50',
                )}
              >
                {o.label[language]}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

const logoColors: Record<MessengerKey, string> = {
  whatsapp: '#25D366', telegram: '#2AABEE', viber: '#7360F2', vk: '#0077FF',
};
const logoPaths: Record<MessengerKey, string> = {
  telegram: 'M21.5 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.4l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.8-.8l3.2-15.1c.3-1.3-.5-1.9-1.6-1.4zM9.3 13.6l9-5.7c.4-.3.8-.1.5.2l-7.4 6.7-.3 3.4-1.8-4.6z',
  whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.6 2.1 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z',
  viber: 'M12 2C6.9 2 3 3.6 3 10.4c0 3.6 1.2 5.6 3.2 6.6V21c0 .5.6.8 1 .4l3-3.1h1.8c5.1 0 9-1.6 9-8.4S17.1 2 12 2zm4.4 12.6c-.4.7-1.3 1.1-2 .9-2.8-.9-5.3-3.2-6.4-6.1-.2-.7.2-1.6.9-2 .4-.2.9-.1 1.2.2l.9 1.2c.3.4.2.9-.1 1.2l-.5.4c.6 1.2 1.6 2.2 2.8 2.8l.4-.5c.3-.4.8-.4 1.2-.1l1.2.9c.4.3.5.8.4 1.1z',
  vk: 'M12.8 17.5C6.9 17.5 3.5 13.4 3.4 6.6h3c.1 5 2.3 7.1 4 7.5V6.6h2.8v4.3c1.7-.2 3.5-2.1 4.1-4.3h2.8c-.5 2.6-2.4 4.5-3.8 5.3 1.4.6 3.6 2.3 4.4 5.6h-3.1c-.6-2.1-2.3-3.8-4.4-4v4h-.4z',
};

const MessengerLogo: React.FC<{ kind: MessengerKey }> = ({ kind }) => (
  <span
    className="flex h-7 w-7 items-center justify-center rounded-full text-white"
    style={{ background: logoColors[kind] }}
    aria-hidden
  >
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d={logoPaths[kind]} /></svg>
  </span>
);

const AlertCircleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 mt-0.5"
    aria-hidden
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
