import { SimpleObject } from '@/models/SimpleObject.model';

export type IldVoiceDetails = {
	costBand?: SimpleObject;
	startDate?: string | null;
	endDate?: string | null;
	costingRuleName?: SimpleObject | null;
	onnetEventClassName?: Array<SimpleObject> | null;
	onnetIldTollCharge?: string | null;
	offnetEventClassName?: Array<SimpleObject> | null;
	offnetIldTollCharge?: string | null;
	fakeId?: string | null;
	id?: string | null;
	countryName?: string;
	hideDeleteBtn?: boolean;
};

export type IldVoiceItem = {
	costBandDesc: string;
	costBandName: string;
	costingRuleName?: string;
	offnetEventClassName?: Array<string>;
	onnetEventClassName?: Array<string>;
	startDtm?: Date;
	onnetIldTollCharge?: number;
	offnetIldTollCharge?: number;
};

export type IldVoiceListItems = {
	fakeId: string;
	isDataFetched: boolean;
	status: string;
	type: string;
	validFrom: string;
	ildVoiceList?: Array<IldVoiceItem>;
	countries?: Array<SimpleObject>;
};
