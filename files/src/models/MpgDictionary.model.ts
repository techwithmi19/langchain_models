import { SimpleObject } from './SimpleObject.model';

export type MpgDictionary = {
	excessCarryOverTo: SimpleObject[];
	feeBasedOn: SimpleObject[];
	chargeToInvoice: SimpleObject[];
	chargeShortfallTo: SimpleObject[];
	chargeShortfallSchedule: SimpleObject[];
	invoiceTypes: SimpleObject[];
};
