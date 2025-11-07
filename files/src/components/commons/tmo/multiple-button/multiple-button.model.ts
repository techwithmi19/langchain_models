export type TmoMultipleButtonColorType = 'primary' | 'error' | string;

export type TmoMultipleButtonItemType = {
	title: string;
	value?: string;
	disabled?: boolean;
};

export type TmoMultipleButtonItemClickEventType = {
	event: PointerEvent;
	item: TmoMultipleButtonItemType;
};
