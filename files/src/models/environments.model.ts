import { TmoChangeRequestDetailsType } from '@/models/change-request.model';

export type TmoEnvironmentType = {
	neighbour: TmoNeighbourType;
	changeRequestDetails?: TmoChangeRequestDetailsType;
};

export type TmoNeighbourType = {
	id: string;
	name: string;
	baseUrl: string;
	parentId?: string;
	objectTypeId?: string;
	objectClassId?: string;
	projectId?: string;
	version?: string;
	attributeSchemaId?: string;
	orderNumber?: string;
};
