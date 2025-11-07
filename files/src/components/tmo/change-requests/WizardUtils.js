import { find } from 'lodash-es';

export const prepareChangeRequestBody = (changeRequest, entityDelta, action) => {
	const changeSet = changeRequest.changeSet;

	if (changeSet === undefined || changeSet === null) {
		return {
			...changeRequest,
			changeSet: [
				{
					action,
					payload: entityDelta,
				},
			],
		};
	}

	const currentAction = find(changeSet, {
		action,
	});

	if (currentAction === undefined || currentAction === null) {
		return {
			...changeRequest,
			changeSet: [
				...changeSet,
				{
					action,
					payload: entityDelta,
				},
			],
		};
	}

	return {
		...changeRequest,
		changeSet: changeSet.map((el) => {
			if (el.action === action) {
				return {
					action,
					payload: {
						...el.payload,
						...entityDelta,
					},
				};
			}
			return el;
		}),
	};
};

export const createPayload = (entity, id) => {
	let payload = {
		...entity,
	};

	if (id) payload.id = id;

	return payload;
};
