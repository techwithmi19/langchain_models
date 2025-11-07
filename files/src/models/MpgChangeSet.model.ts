import { MpgQrList } from './MpgQrModels.model';
import { MpgTermsEntity } from './MpgTermsEntity.model';

export type MpgChangeSet = {
	id?: string;
	mpgTerms?: MpgTermsEntity[];
	qrList?: MpgQrList[] | undefined;
};
