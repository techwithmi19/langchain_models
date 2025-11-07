import { MpgQrRow } from './MpgQrModels.model';

export type TimelineItem = {
	fakeId?: string;
	id?: string;
	status?: string;
	statuses?: any;
	validFrom?: string;
	validTo?: string;
	type?: string;
	isDataFetched?: boolean;
	pricing?: any;
	category?: any;
	heading?: string;
	entities?: MpgQrRow[];
	isDuplicateAndUnloaded?: boolean;
};
