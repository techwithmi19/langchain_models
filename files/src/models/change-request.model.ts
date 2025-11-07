export type TmoChangeSetEntityType = {
	action: string;
	payload: Record<string, unknown> | Record<string, unknown>[];
};

export type TmoChangeRequestDetailsType = TmoChangeRequestType & {
	changeSet: TmoChangeSetEntityType[];
};

export type TmoChangeRequestLastActiveErrorType = {
	id: string;
	parentId?: string;
	objectTypeId?: string;
	objectClassId?: string;
	name?: string;
	version?: string;
	attributeSchemaId?: string;
	orderNumber?: string;
	stackTrace?: string;
	errorMessage?: string;
};

export type TmoChangeRequestType = {
	id: string;
	changeRequestId: string;
	wizardType: string;
	status: string;
	attributeSchemaId?: string;
	createdBy?: string;
	createdDate?: string;
	lastModifiedBy?: string;
	lastModifiedDate?: string;
	objectClassId?: string;
	objectTypeId?: string;
	orderNumber?: string;
	parentId?: string;
	plannedLaunchDate?: string;
	type?: string;
	uniqueId?: string;
	version?: string;
	name?: string;
	partnerName?: string;
	transition?: string;
	newPartnerName?: string;
	lastActiveError?: TmoChangeRequestLastActiveErrorType;
};
