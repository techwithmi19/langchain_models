import { DropdownItemModel } from '@/models/DropdownItemModel';

export type InternationalRoamingTypeModel = {
	countryName: string;
	startDtm?: string | null;
	endDtm?: string | null;
	charge?: number | null;
	chargeUOM?: DropdownItemModel | null;
	costingRule?: DropdownItemModel | null;
	hideDeleteBtn?: boolean | false;
};
