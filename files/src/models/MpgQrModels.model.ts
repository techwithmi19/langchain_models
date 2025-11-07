import { SimpleObject } from './SimpleObject.model';

export type MpgQrList = {
	entities?: MpgQrRow[];
	validFrom?: string;
};

export type MpgQrRow = {
	id?: string | number;
	partner?: SimpleObject;
	qr?: SimpleObject;
	brand?: string;
	plansNames?: (SimpleObject | undefined)[];
	deleted?: boolean;
	type?: string;
	newEntity?: boolean;
	filtered?: boolean;
	invoiceType?: SimpleObject | undefined;
	startDate: string | null;
};
