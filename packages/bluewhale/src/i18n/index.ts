export type SupportedLocale = 'en' | 'es' | 'fr' | 'zh' | 'ru';

export interface AddressInputTranslations {
  contractAddressWarning: string;
  muxedAddressMemoWarning: string;
  memoConflictTitle: string;
  memoConflictDescription: string;
  memoConflictConvertButton: string;
  inputPlaceholder: string;
  inputAriaLabel: string;
  memoLabel: string;
  memoHint: string;
  memoTypeNone: string;
  memoTypeText: string;
  memoTypeId: string;
  memoTypeHash: string;
  memoTypeReturn: string;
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
    contractAddressWarning: 'Contract addresses cannot be used for standard payments.',
    muxedAddressMemoWarning: 'Memo is ignored when using an M-address (routing ID is encoded in the address).',
    memoConflictTitle: 'Memo conflict detected',
    memoConflictDescription:
      'This destination requires a memo, but the memo you entered conflicts with the address. Sending without resolving this may result in lost funds.',
    memoConflictConvertButton: 'Convert to M-address',
    inputPlaceholder: 'Enter Stellar address (G..., M..., or C...)',
    inputAriaLabel: 'Stellar address',
    memoLabel: 'Memo',
    memoHint: 'Optional memo for routing',
    memoTypeNone: 'None',
    memoTypeText: 'Text',
    memoTypeId: 'ID',
    memoTypeHash: 'Hash',
    memoTypeReturn: 'Return',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    copyFailedLabel: 'Copy failed',
    routingBaseAccount: 'Base Account',
    routingRoutingId: 'Routing ID',
    routingMemo: 'Memo',
    typeBadgeTooltip: 'Stellar address type',
    errorInvalidAddress: 'Invalid Stellar address',
    errorRequired: 'Address is required',
    errorInvalidMemo: 'Invalid memo',
  },
  es: {
    contractAddressWarning: 'Las direcciones de contrato no se pueden usar para pagos estándar.',
    muxedAddressMemoWarning: 'El memo se ignora al usar una dirección M (el ID de enrutamiento está codificado en la dirección).',
    memoConflictTitle: 'Conflicto de memo detectado',
    memoConflictDescription:
      'Este destino requiere un memo, pero el memo ingresado entra en conflicto con la dirección.',
    memoConflictConvertButton: 'Convertir a dirección M',
    inputPlaceholder: 'Ingrese dirección Stellar (G..., M..., o C...)',
    inputAriaLabel: 'Dirección Stellar',
    memoLabel: 'Memo',
    memoHint: 'Memo opcional para enrutamiento',
    memoTypeNone: 'Ninguno',
    memoTypeText: 'Texto',
    memoTypeId: 'ID',
    memoTypeHash: 'Hash',
    memoTypeReturn: 'Retorno',
    copyLabel: 'Copiar',
    copiedLabel: 'Copiado',
    copyFailedLabel: 'Error al copiar',
    routingBaseAccount: 'Cuenta Base',
    routingRoutingId: 'ID de Enrutamiento',
    routingMemo: 'Memo',
    typeBadgeTooltip: 'Tipo de dirección Stellar',
    errorInvalidAddress: 'Dirección Stellar inválida',
    errorRequired: 'La dirección es obligatoria',
    errorInvalidMemo: 'Memo inválido',
  },
  fr: {
    contractAddressWarning: 'Les adresses de contrat ne peuvent pas être utilisées pour les paiements standard.',
    muxedAddressMemoWarning: "Le mémo est ignoré lors de l'utilisation d'une adresse M (l'ID de routage est encodé dans l'adresse).",
    memoConflictTitle: 'Conflit de mémo détecté',
    memoConflictDescription:
      'Cette destination nécessite un mémo, mais le mémo saisi est en conflit avec l’adresse.',
    memoConflictConvertButton: 'Convertir en adresse M',
    inputPlaceholder: 'Entrez une adresse Stellar (G..., M..., ou C...)',
    inputAriaLabel: 'Adresse Stellar',
    memoLabel: 'Mémo',
    memoHint: 'Mémo optionnel pour le routage',
    memoTypeNone: 'Aucun',
    memoTypeText: 'Texte',
    memoTypeId: 'ID',
    memoTypeHash: 'Hash',
    memoTypeReturn: 'Retour',
    copyLabel: 'Copier',
    copiedLabel: 'Copié',
    copyFailedLabel: 'Échec de copie',
    routingBaseAccount: 'Compte de base',
    routingRoutingId: 'ID de routage',
    routingMemo: 'Mémo',
    typeBadgeTooltip: 'Type d’adresse Stellar',
    errorInvalidAddress: 'Adresse Stellar invalide',
    errorRequired: 'L’adresse est requise',
    errorInvalidMemo: 'Mémo invalide',
  },
  zh: {
    contractAddressWarning: '合约地址不能用于标准付款。',
    muxedAddressMemoWarning: '使用 M 地址时将忽略备注（路由 ID 已编码在地址中）。',
    memoConflictTitle: '检测到备注冲突',
    memoConflictDescription: '此目标需要备注，但您输入的备注与地址冲突。',
    memoConflictConvertButton: '转换为 M 地址',
    inputPlaceholder: '输入 Stellar 地址 (G..., M..., 或 C...)',
    inputAriaLabel: 'Stellar 地址',
    memoLabel: '备注',
    memoHint: '用于路由的可选备注',
    memoTypeNone: '无',
    memoTypeText: '文本',
    memoTypeId: 'ID',
    memoTypeHash: '哈希',
    memoTypeReturn: '返回',
    copyLabel: '复制',
    copiedLabel: '已复制',
    copyFailedLabel: '复制失败',
    routingBaseAccount: '基础账户',
    routingRoutingId: '路由 ID',
    routingMemo: '备注',
    typeBadgeTooltip: 'Stellar 地址类型',
    errorInvalidAddress: '无效的 Stellar 地址',
    errorRequired: '地址为必填项',
    errorInvalidMemo: '无效的备注',
  },
  ru: {
    contractAddressWarning: 'Адреса контрактов нельзя использовать для стандартных платежей.',
    muxedAddressMemoWarning: 'Memo игнорируется при использовании M-адреса (ID маршрутизации закодирован в адресе).',
    memoConflictTitle: 'Обнаружен конфликт memo',
    memoConflictDescription: 'Для этого получателя требуется memo, но введённое значение конфликтует с адресом.',
    memoConflictConvertButton: 'Преобразовать в M-адрес',
    inputPlaceholder: 'Введите адрес Stellar (G..., M..., или C...)',
    inputAriaLabel: 'Адрес Stellar',
    memoLabel: 'Memo',
    memoHint: 'Необязательное memo для маршрутизации',
    memoTypeNone: 'Нет',
    memoTypeText: 'Текст',
    memoTypeId: 'ID',
    memoTypeHash: 'Хэш',
    memoTypeReturn: 'Возврат',
    copyLabel: 'Копировать',
    copiedLabel: 'Скопировано',
    copyFailedLabel: 'Ошибка копирования',
    routingBaseAccount: 'Базовый аккаунт',
    routingRoutingId: 'ID маршрутизации',
    routingMemo: 'Memo',
    typeBadgeTooltip: 'Тип адреса Stellar',
    errorInvalidAddress: 'Неверный адрес Stellar',
    errorRequired: 'Адрес обязателен',
    errorInvalidMemo: 'Неверное memo',
  },
};

export function getTranslations(locale: SupportedLocale = 'en'): AddressInputTranslations {
  return translations[locale] ?? translations.en;
}
