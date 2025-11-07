import { SimpleObject } from './SimpleObject.model';

export type BrpsDictionary = {
	invoiceTypes: SimpleObject[];
	chargeToInvoice: SimpleObject[];
	chargeShortfallTo: SimpleObject[];
	chargeShortfallSchedule: SimpleObject[];
};
