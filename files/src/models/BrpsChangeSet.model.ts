import { BrpsRevenueList } from '@/models/BrpsRevenueModels.model';
import { BrpsTerms } from './BrpsTermsModels.model';

export type BrpsChangeSet = {
	id?: string;
	brpsTerms?: BrpsTerms[];
	qrList?: BrpsRevenueList[] | undefined;
};
