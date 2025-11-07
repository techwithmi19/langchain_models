import { SimpleObject } from './SimpleObject.model';

export type BrpsTerms = {
	id?: string | number;
	brpsName?: string;
	brpsDuration?: number;
	primaryPartner?: SimpleObject;
	total?: number;
	brpsTargetSetId?: string;
	showProgress?: boolean;
	chargedToInvoice?: SimpleObject;
	shortfallDuration?: number;
	chargedShortfallTo?: SimpleObject;
	shortfallChargeSchedule?: SimpleObject;
};
