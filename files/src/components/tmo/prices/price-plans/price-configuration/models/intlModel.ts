import { DropdownItemModel } from '@/components/tmo/prices/price-plans/price-configuration/models/dropdownItemModel';

export type IntlModel = {
	countryName: string;
	startDtm?: string;
	endDtm?: string;
	charge?: number;
	chargeUOM?: DropdownItemModel;
	costingRule?: DropdownItemModel;
	hideDeleteBtn?: boolean;
};
