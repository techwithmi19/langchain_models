import { TimelineModel } from '@/components/tmo/prices/price-plans/price-configuration/models/timelineModel';

export type TimelineListModel = {
	eventTypeId: number;
	pricePlanId: number;
	timelineList: [TimelineModel];
};
