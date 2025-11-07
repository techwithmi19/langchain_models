import { SimpleObject } from './SimpleObject.model';
import { TmoObjectType } from './TmoObjectType.model';

export type MpgTermsEntity = {
	associatedPartners?: TmoObjectType[];
	carryoverTo?: SimpleObject;
	chargedShortfallTo?: SimpleObject;
	chargedToInvoice?: SimpleObject;
	duration?: number;
	fee?: string;
	feeBasedOn?: SimpleObject;
	mpgName?: string;
	primaryPartner?: string | TmoObjectType;
	shortfallChargeSchedule?: SimpleObject;
	showProgress?: boolean;
	total?: number;
	billPeriodCloseDateId?: string;
	shortFallChange?: boolean;
};
