import { INTERNATIONAL_ROAMING_TYPE } from '@/utils/mixins/enums/tmo/intl-roaming-constants';
import {
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';

export function getMappingEventAPIKey(intlEventType: string): string {
	switch (intlEventType) {
		case INTERNATIONAL_ROAMING_TYPE.VOICE:
			return PRICE_PLAN_TYPE_MAPPING_TO_API.INTERNATIONAL_ROAMING_VOICE;
		case INTERNATIONAL_ROAMING_TYPE.DATA:
			return PRICE_PLAN_TYPE_MAPPING_TO_API.INTERNATIONAL_ROAMING_DATA;
		case INTERNATIONAL_ROAMING_TYPE.SMS:
			return PRICE_PLAN_TYPE_MAPPING_TO_API.INTERNATIONAL_ROAMING_SMS;
		default:
			return '';
	}
}
export function getMappingEventCRModifyAction(intlEventType: string): string {
	switch (intlEventType) {
		case INTERNATIONAL_ROAMING_TYPE.VOICE:
			return WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_VOICE_RATE;
		case INTERNATIONAL_ROAMING_TYPE.DATA:
			return WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_DATA_RATE;
		case INTERNATIONAL_ROAMING_TYPE.SMS:
			return WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_SMS_RATE;
		default:
			return '';
	}
}

export function getMappingEventCRDeleteAction(intlEventType: string): string {
	switch (intlEventType) {
		case INTERNATIONAL_ROAMING_TYPE.VOICE:
			return WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_VOICE_RATE;
		case INTERNATIONAL_ROAMING_TYPE.DATA:
			return WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_DATA_RATE;
		case INTERNATIONAL_ROAMING_TYPE.SMS:
			return WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_SMS_RATE;
		default:
			return '';
	}
}

export function getMappingEventPayloadKey(intlEventType: string): string {
	switch (intlEventType) {
		case INTERNATIONAL_ROAMING_TYPE.VOICE:
			return PRICE_PLAN_TYPE.INTL_VOICE;
		case INTERNATIONAL_ROAMING_TYPE.DATA:
			return PRICE_PLAN_TYPE.INTL_DATA;
		case INTERNATIONAL_ROAMING_TYPE.SMS:
			return PRICE_PLAN_TYPE.INTL_SMS;
		default:
			return '';
	}
}

export function getMappingEventStandardRateKey(intlEventType: string): string {
	switch (intlEventType) {
		case INTERNATIONAL_ROAMING_TYPE.VOICE:
			return 'intlVoice';
		case INTERNATIONAL_ROAMING_TYPE.DATA:
			return 'intlData';
		case INTERNATIONAL_ROAMING_TYPE.SMS:
			return 'intlSMS';
		default:
			return '';
	}
}
