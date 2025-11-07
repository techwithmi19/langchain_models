import { IntlModel } from '@/components/tmo/prices/price-plans/price-configuration/models/intlModel';

export type IntlListModel = {
	fakeId: string;
	isDataFetched: boolean;
	pricingType?: string;
	status: string;
	type: string;
	validFrom: string;
	intlList?: [IntlModel];
};
