import { SimpleObject } from '@/models/SimpleObject.model';

export type CombinedUnitsData = {
	fakeId?: string;
	data?: boolean;
	dataExcludeEvents?: SimpleObject[];
	dataIncludeEvents?: SimpleObject[];
	dataUnit?: number;
	dataCustomizedPricing?: boolean;
	dataPricingName?: string;
};

export type CombinedUnitsSms = {
	sms?: boolean;
	smsExcludeEvents?: SimpleObject[];
	smsIncludeEvents?: SimpleObject[];
	smsUnit?: number;
	smsCustomizedPricing?: boolean;
	smsPricingName?: string;
};

export type CombinedUnitsVoice = {
	voice?: boolean;
	voiceExcludeEvents?: SimpleObject[];
	voiceIncludeEvents?: SimpleObject[];
	voiceUnit?: number;
	voiceCustomizedPricing?: boolean;
	voicePricingName?: string;
};

export type CombinedUnits = {
	aggregationLevel?: string;
	mrcIncludedUnits?: number;
	overageCharge?: number;
	validFrom?: string;
};

export type CombinedUnitsItemPayload = {
	eventTypeId?: number;
	eventTypeName?: string;
	conversionUnit?: number;
	includedEventClass: SimpleObject[];
	excludedEventClass: SimpleObject[];
	customizedPricing?: boolean;
	pricingName?: string;
};

export type CombinedUnitsModel = CombinedUnits &
	CombinedUnitsData &
	CombinedUnitsSms &
	CombinedUnitsVoice;

export type CombinedUnitsPayload = CombinedUnits & {
	combinedInfo?: CombinedUnitsItemPayload[];
};
