import { SimpleObject } from './SimpleObject.model';

export type BrpsRevenueList = {
	entities?: BrpsRevenueRow[];
	validFrom?: string;
};

export type BrpsRevenueRow = {
	id?: string | number;
	partner?: SimpleObject;
	revenue?: SimpleObject;
	brand?: string;
	plansNames?: (SimpleObject | undefined)[];
	deleted?: boolean;
	type?: string;
	startDate?: string | null;
	newEntity?: boolean;
	filtered?: boolean;
	qr?: SimpleObject;
	invoiceType?: SimpleObject;
};
