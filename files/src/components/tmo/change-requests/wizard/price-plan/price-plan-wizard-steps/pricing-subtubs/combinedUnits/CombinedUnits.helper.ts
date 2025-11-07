import {
	CombinedUnitsData,
	CombinedUnitsVoice,
	CombinedUnitsSms,
	CombinedUnitsModel,
	CombinedUnitsPayload,
	CombinedUnitsItemPayload,
} from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.model';
import isEmpty from 'lodash-es/isEmpty';
import {
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';

export const transformToCombinedUnitsModel = (
	payload: CombinedUnitsPayload
): CombinedUnitsModel => {
	const data: CombinedUnitsData = {
		data: false,
		dataIncludeEvents: [],
		dataExcludeEvents: [],
		dataCustomizedPricing: false,
		dataPricingName: PRICE_PLAN_TYPE.CUSTOMIZED,
	};
	const voice: CombinedUnitsVoice = {
		voice: false,
		voiceIncludeEvents: [],
		voiceExcludeEvents: [],
		voiceCustomizedPricing: false,
		voicePricingName: PRICE_PLAN_TYPE.CUSTOMIZED,
	};
	const sms: CombinedUnitsSms = {
		sms: false,
		smsIncludeEvents: [],
		smsExcludeEvents: [],
		smsCustomizedPricing: false,
		smsPricingName: PRICE_PLAN_TYPE.CUSTOMIZED,
	};

	if (!isEmpty(payload.combinedInfo)) {
		const combinedInfo = payload.combinedInfo ?? [];
		combinedInfo.forEach((item) => {
			switch (item.eventTypeId) {
				case PRICE_PLAN_TYPE_MAPPING_TO_API.DATA:
					data.data = true;
					data.dataUnit = item.conversionUnit;
					data.dataIncludeEvents = item.includedEventClass;
					data.dataExcludeEvents = item.excludedEventClass;
					data.dataCustomizedPricing = item.customizedPricing;
					data.dataPricingName = item.pricingName;
					break;
				case PRICE_PLAN_TYPE_MAPPING_TO_API.VOICE:
					voice.voice = true;
					voice.voiceUnit = item.conversionUnit;
					voice.voiceIncludeEvents = item.includedEventClass;
					voice.voiceExcludeEvents = item.excludedEventClass;
					voice.voiceCustomizedPricing = item.customizedPricing;
					voice.voicePricingName = item.pricingName;
					break;
				case PRICE_PLAN_TYPE_MAPPING_TO_API.SMS:
					sms.sms = true;
					sms.smsUnit = item.conversionUnit;
					sms.smsIncludeEvents = item.includedEventClass;
					sms.smsExcludeEvents = item.excludedEventClass;
					sms.smsCustomizedPricing = item.customizedPricing;
					sms.smsPricingName = item.pricingName;
					break;
			}
		});
	}

	const model: CombinedUnitsModel = {
		aggregationLevel: payload.aggregationLevel,
		mrcIncludedUnits: payload.mrcIncludedUnits,
		overageCharge: payload.overageCharge,
		validFrom: payload.validFrom,
		data: data.data,
		dataUnit: data.dataUnit,
		dataExcludeEvents: data.dataExcludeEvents,
		dataIncludeEvents: data.dataIncludeEvents,
		dataCustomizedPricing: data.dataCustomizedPricing,
		dataPricingName: data.dataPricingName,
		voice: voice.voice,
		voiceUnit: voice.voiceUnit,
		voiceExcludeEvents: voice.voiceExcludeEvents,
		voiceIncludeEvents: voice.voiceIncludeEvents,
		voiceCustomizedPricing: voice.voiceCustomizedPricing,
		voicePricingName: voice.voicePricingName,
		sms: sms.sms,
		smsUnit: sms.smsUnit,
		smsExcludeEvents: sms.smsExcludeEvents,
		smsIncludeEvents: sms.smsIncludeEvents,
		smsCustomizedPricing: sms.smsCustomizedPricing,
		smsPricingName: sms.smsPricingName,
	};

	return model;
};

export const transformToCombinedUnitsPayload = (
	model: CombinedUnitsModel
): CombinedUnitsPayload => {
	const combinedInfo: CombinedUnitsItemPayload[] = [];
	const dataInfo: CombinedUnitsItemPayload = {
		excludedEventClass: [],
		includedEventClass: [],
		eventTypeId: PRICE_PLAN_TYPE_MAPPING_TO_API.DATA,
		eventTypeName: PRICE_PLAN_TYPE.DATA,
		customizedPricing: false,
		pricingName: PRICE_PLAN_TYPE.CUSTOMIZED,
	};
	const voiceInfo: CombinedUnitsItemPayload = {
		excludedEventClass: [],
		includedEventClass: [],
		eventTypeId: PRICE_PLAN_TYPE_MAPPING_TO_API.VOICE,
		eventTypeName: PRICE_PLAN_TYPE.VOICE,
		customizedPricing: false,
		pricingName: PRICE_PLAN_TYPE.CUSTOMIZED,
	};
	const smsInfo: CombinedUnitsItemPayload = {
		excludedEventClass: [],
		includedEventClass: [],
		eventTypeId: PRICE_PLAN_TYPE_MAPPING_TO_API.SMS,
		eventTypeName: PRICE_PLAN_TYPE.SMS,
		customizedPricing: false,
		pricingName: PRICE_PLAN_TYPE.CUSTOMIZED,
	};

	if (model.data) {
		dataInfo.conversionUnit = model.dataUnit;
		dataInfo.customizedPricing = model.dataCustomizedPricing;
		dataInfo.pricingName = model.dataPricingName;
		dataInfo.includedEventClass.push(...(model.dataIncludeEvents || []));
		dataInfo.excludedEventClass.push(...(model.dataExcludeEvents || []));
		combinedInfo.push(dataInfo);
	}

	if (model.voice) {
		voiceInfo.conversionUnit = model.voiceUnit;
		voiceInfo.customizedPricing = model.voiceCustomizedPricing;
		voiceInfo.pricingName = model.voicePricingName;
		voiceInfo.includedEventClass.push(...(model.voiceIncludeEvents || []));
		voiceInfo.excludedEventClass.push(...(model.voiceExcludeEvents || []));
		combinedInfo.push(voiceInfo);
	}

	if (model.sms) {
		smsInfo.conversionUnit = model.smsUnit;
		smsInfo.customizedPricing = model.smsCustomizedPricing;
		smsInfo.pricingName = model.smsPricingName;
		smsInfo.includedEventClass.push(...(model.smsIncludeEvents || []));
		smsInfo.excludedEventClass.push(...(model.smsExcludeEvents || []));

		combinedInfo.push(smsInfo);
	}

	const payload: CombinedUnitsPayload = {
		aggregationLevel: model.aggregationLevel,
		mrcIncludedUnits: model.mrcIncludedUnits,
		overageCharge: Number(model.overageCharge),
		validFrom: model.validFrom,
		combinedInfo: combinedInfo,
	};

	return payload;
};
