export type AddressInputLocale = 'en' | 'es' | 'fr' | 'zh' | 'ru';

export interface AddressInputTranslations {
  contractAddressWarning: string;
  muxedAddressMemoWarning: string;
  memoConflictTitle: string;
  memoConflictDescription: string;
  memoConflictConvertButton: string;
}

export const ADDRESS_INPUT_TRANSLATIONS: Record<AddressInputLocale, AddressInputTranslations> = {
  en: {
    contractAddressWarning: 'Contract addresses cannot be used for standard payments.',
    muxedAddressMemoWarning: 'Memo is ignored when using an M-address (routing ID is encoded in the address).',
    memoConflictTitle: 'Memo conflict detected',
    memoConflictDescription:
      'This destination requires a memo, but the memo you entered conflicts with the address. Sending without resolving this may result in lost funds.',
    memoConflictConvertButton: 'Convert to M-address',
  },
  es: {
    contractAddressWarning: 'Las direcciones de contrato no se pueden usar para pagos estándar.',
    muxedAddressMemoWarning: 'El memo se ignora al usar una dirección M (el ID de enrutamiento está codificado en la dirección).',
    memoConflictTitle: 'Conflicto de memo detectado',
    memoConflictDescription:
      'Este destino requiere un memo, pero el memo introducido entra en conflicto con la dirección. Enviar sin resolver esto puede provocar la pérdida de fondos.',
    memoConflictConvertButton: 'Convertir a dirección M',
  },
  fr: {
    contractAddressWarning: 'Les adresses de contrat ne peuvent pas être utilisées pour des paiements standard.',
    muxedAddressMemoWarning: "Le mémo est ignoré avec une adresse M (l'identifiant de routage est intégré à l'adresse).",
    memoConflictTitle: 'Conflit de mémo détecté',
    memoConflictDescription:
      "Cette destination nécessite un mémo, mais le mémo saisi est en conflit avec l'adresse. Envoyer sans résoudre ce problème peut entraîner une perte de fonds.",
    memoConflictConvertButton: 'Convertir en adresse M',
  },
  zh: {
    contractAddressWarning: '合约地址不能用于标准付款。',
    muxedAddressMemoWarning: '使用 M 地址时会忽略备注（路由 ID 已编码在地址中）。',
    memoConflictTitle: '检测到备注冲突',
    memoConflictDescription: '此目标需要备注，但您输入的备注与地址冲突。未解决此问题就发送可能导致资金损失。',
    memoConflictConvertButton: '转换为 M 地址',
  },
  ru: {
    contractAddressWarning: 'Адреса контрактов нельзя использовать для стандартных платежей.',
    muxedAddressMemoWarning: 'При использовании M-адреса memo игнорируется (идентификатор маршрутизации закодирован в адресе).',
    memoConflictTitle: 'Обнаружен конфликт memo',
    memoConflictDescription:
      'Для этого получателя требуется memo, но введённое memo конфликтует с адресом. Отправка без устранения конфликта может привести к потере средств.',
    memoConflictConvertButton: 'Преобразовать в M-адрес',
  },
};

export function getAddressInputTranslations(
  locale: AddressInputLocale,
  overrides?: Partial<AddressInputTranslations>,
): AddressInputTranslations {
  return { ...ADDRESS_INPUT_TRANSLATIONS[locale], ...overrides };
}
