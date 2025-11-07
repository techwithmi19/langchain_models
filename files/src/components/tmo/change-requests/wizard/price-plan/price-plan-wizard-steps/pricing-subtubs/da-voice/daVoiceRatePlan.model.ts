import { SimpleObject } from '@/models/SimpleObject.model';

export type daVoiceRatePlan = {
	ratingAccountNum?: string;
	ratingAccountTariffID?: string;
	effectiveDat?: Date;
	ratingCatId?: number;
	billingCatId?: number;
	ratingTariffID?: number;
	pricingCategory?: string;
	productId?: number;
	Action?: string;
	eventTypeId?: number;
	costBandId?: number;
	costingRuleId?: number;
	onnetAirtimecharge?: string;
	onnetTollcharge?: string;
	onneteventclass?: SimpleObject[];
	offnetAirtimecharge?: string;
	offnetTollcharge?: string;
	offneteventclass?: SimpleObject[];
	id?: string;
	rowKey?: string;
	hideDeleteBtn?: false;
};
