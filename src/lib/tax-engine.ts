export interface TaxCalculationParams {
  vendorStateCode: string;
  clientStateCode?: string;
  subtotal: number;
  discount?: number;
  taxRatePercent?: number; // e.g. 18 for 18% GST
  applyTds?: boolean;
  tdsRatePercent?: number; // e.g. 10 for 10% TDS
}

export interface TaxCalculationResult {
  taxableAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  tdsRate: number;
  tdsAmount: number;
  totalTax: number;
  totalAmount: number;
  isIntraState: boolean;
}

export function calculateIndianGST(params: TaxCalculationParams): TaxCalculationResult {
  const discount = params.discount || 0;
  const taxableAmount = Math.max(0, params.subtotal - discount);
  const taxRate = params.taxRatePercent !== undefined ? params.taxRatePercent : 18;
  const tdsRate = params.applyTds ? (params.tdsRatePercent !== undefined ? params.tdsRatePercent : 10) : 0;

  // Compare state codes (defaulting vendor and client to '27' Maharashtra if unassigned)
  const vendorState = (params.vendorStateCode || '27').trim();
  const clientState = (params.clientStateCode || vendorState).trim();
  const isIntraState = vendorState === clientState;

  let cgstRate = 0;
  let cgstAmount = 0;
  let sgstRate = 0;
  let sgstAmount = 0;
  let igstRate = 0;
  let igstAmount = 0;

  if (isIntraState) {
    cgstRate = taxRate / 2;
    sgstRate = taxRate / 2;
    cgstAmount = (taxableAmount * cgstRate) / 100;
    sgstAmount = (taxableAmount * sgstRate) / 100;
  } else {
    igstRate = taxRate;
    igstAmount = (taxableAmount * igstRate) / 100;
  }

  const totalTax = cgstAmount + sgstAmount + igstAmount;
  const tdsAmount = (taxableAmount * tdsRate) / 100;
  const totalAmount = taxableAmount + totalTax;

  return {
    taxableAmount,
    cgstRate,
    cgstAmount,
    sgstRate,
    sgstAmount,
    igstRate,
    igstAmount,
    tdsRate,
    tdsAmount,
    totalTax,
    totalAmount,
    isIntraState
  };
}

export const COMMON_HSN_SAC_CODES = [
  { code: '998314', description: 'Information Technology Software Development Services', rate: 18 },
  { code: '998313', description: 'Information Technology Infrastructure & Cloud Management', rate: 18 },
  { code: '998311', description: 'Management Consulting & Business Operations', rate: 18 },
  { code: '998319', description: 'Other Technical & Professional Services', rate: 18 },
];
