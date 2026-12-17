export type SupportedLocale = 'en' | 'es' | 'fr' | 'zh' | 'ru';

export interface AddressInputTranslations {
  contractAddressWarning: string;
  muxedAddressMemoWarning: string;
  inputPlaceholder: string;
  inputAriaLabel: string;
  memoLabel: string;
  memoHint: string;
  memoTypeNone: string;
  memoTypeText: string;
  memoTypeId: string;
  memoTypeHash: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
  routingBaseAccount: string;
  routingRoutingId: string;
  routingMemo: string;
  typeBadgeTooltip: string;
  errorInvalidAddress: string;
  errorRequired: string;
  errorInvalidMemo: string;
}

const translations: Record<SupportedLocale, AddressInputTranslations> = {
  en: {
    contractAddressWarning: 'This is a contract address. Sending to it may not be supported by all wallets.',
    muxedAddressMemoWarning: 'This is a muxed address. The memo field is ignored for muxed addresses.',
    inputPlaceholder: 'Paste Stellar address',
    inputAriaLabel: 'Stellar address input',
    memoLabel: 'Memo (Optional)',
    memoHint: 'Add a memo to identify this transaction',
    memoTypeNone: 'None',
    memoTypeText: 'Text',
    memoTypeId: 'ID',
    memoTypeHash: 'Hash',
    copyLabel: 'Copy',
    copiedLabel: '✓ Copied!',
    copyFailedLabel: 'Copy failed',
    routingBaseAccount: 'Base account:',
    routingRoutingId: 'Routing ID:',
    routingMemo: 'Memo:',
    typeBadgeTooltip: 'Address type',
    errorInvalidAddress: 'Invalid Stellar address',
    errorRequired: 'Address is required',
    errorInvalidMemo: 'Invalid memo value',
  },
  es: {
    contractAddressWarning: 'Esta es una dirección de contrato. Es posible que no todas las billeteras admitan envíos a ella.',
    muxedAddressMemoWarning: 'Esta es una dirección muxed. El campo de memo se ignora para direcciones muxed.',
    inputPlaceholder: 'Pega la dirección de Stellar',
    inputAriaLabel: 'Campo de dirección de Stellar',
    memoLabel: 'Memo (Opcional)',
    memoHint: 'Agrega un memo para identificar esta transacción',
    memoTypeNone: 'Ninguno',
    memoTypeText: 'Texto',
    memoTypeId: 'ID',
    memoTypeHash: 'Hash',
    copyLabel: 'Copiar',
    copiedLabel: '✓ ¡Copiado!',
    copyFailedLabel: 'Error al copiar',
    routingBaseAccount: 'Cuenta base:',
    routingRoutingId: 'ID de enrutamiento:',
    routingMemo: 'Memo:',
    typeBadgeTooltip: 'Tipo de dirección',
    errorInvalidAddress: 'Dirección de Stellar no válida',
    errorRequired: 'La dirección es obligatoria',
    errorInvalidMemo: 'Valor de memo no válido',
  },
  fr: {
    contractAddressWarning: "Ceci est une adresse de contrat. L'envoi vers celle-ci peut ne pas être pris en charge par tous les portefeuilles.",
    muxedAddressMemoWarning: "Ceci est une adresse muxed. Le champ mémo est ignoré pour les adresses muxed.",
    inputPlaceholder: 'Collez une adresse Stellar',
    inputAriaLabel: "Champ d'adresse Stellar",
    memoLabel: 'Mémo (Facultatif)',
    memoHint: 'Ajoutez un mémo pour identifier cette transaction',
    memoTypeNone: 'Aucun',
    memoTypeText: 'Texte',
    memoTypeId: 'ID',
    memoTypeHash: 'Hash',
    copyLabel: 'Copier',
    copiedLabel: '✓ Copié !',
    copyFailedLabel: 'Échec de la copie',
    routingBaseAccount: 'Compte de base :',
    routingRoutingId: 'ID de routage :',
    routingMemo: 'Mémo :',
    typeBadgeTooltip: "Type d'adresse",
    errorInvalidAddress: 'Adresse Stellar invalide',
    errorRequired: "L'adresse est requise",
    errorInvalidMemo: 'Valeur de mémo invalide',
  },
  zh: {
    contractAddressWarning: '这是一个合约地址。并非所有钱包都支持向该地址发送。',
    muxedAddressMemoWarning: '这是一个 muxed 地址。muxed 地址会忽略备注字段。',
    inputPlaceholder: '粘贴 Stellar 地址',
    inputAriaLabel: 'Stellar 地址输入框',
    memoLabel: '备注（可选）',
    memoHint: '添加备注以标识此交易',
    memoTypeNone: '无',
    memoTypeText: '文本',
    memoTypeId: 'ID',
    memoTypeHash: '哈希',
    copyLabel: '复制',
    copiedLabel: '✓ 已复制！',
    copyFailedLabel: '复制失败',
    routingBaseAccount: '基础账户：',
    routingRoutingId: '路由 ID：',
    routingMemo: '备注：',
    typeBadgeTooltip: '地址类型',
    errorInvalidAddress: '无效的 Stellar 地址',
    errorRequired: '地址为必填项',
    errorInvalidMemo: '无效的备注值',
  },
  ru: {
    contractAddressWarning: 'Это адрес контракта. Отправка на него может поддерживаться не всеми кошельками.',
    muxedAddressMemoWarning: 'Это muxed-адрес. Поле memo игнорируется для muxed-адресов.',
    inputPlaceholder: 'Вставьте адрес Stellar',
    inputAriaLabel: 'Поле ввода адреса Stellar',
    memoLabel: 'Memo (необязательно)',
    memoHint: 'Добавьте memo для идентификации этой транзакции',
    memoTypeNone: 'Нет',
    memoTypeText: 'Текст',
    memoTypeId: 'ID',
    memoTypeHash: 'Хеш',
    copyLabel: 'Копировать',
    copiedLabel: '✓ Скопировано!',
    copyFailedLabel: 'Не удалось скопировать',
    routingBaseAccount: 'Базовый аккаунт:',
    routingRoutingId: 'ID маршрутизации:',
    routingMemo: 'Memo:',
    typeBadgeTooltip: 'Тип адреса',
    errorInvalidAddress: 'Недопустимый адрес Stellar',
    errorRequired: 'Адрес обязателен',
    errorInvalidMemo: 'Недопустимое значение memo',
  },
};

function normalizeLocale(locale?: string): SupportedLocale {
  if (!locale) return 'en';
  const base = locale.toLowerCase().split(/[-_]/)[0];
  if (base in translations) return base as SupportedLocale;
  return 'en';
}

export function getAddressInputTranslations(locale?: string): AddressInputTranslations {
  return translations[normalizeLocale(locale)];
}
