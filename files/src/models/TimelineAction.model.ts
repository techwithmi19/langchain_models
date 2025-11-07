import { ChipModel } from '../components/tmo/prices/price-plans/price-configuration/models/chipModel';

export type TimelineAction = {
	action: string;
	newChipsItem: ChipModel[];
	updateChip: any;
};
