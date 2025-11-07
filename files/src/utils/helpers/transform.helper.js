export const transformToNormalizedRecord = (list, key = 'id') => {
	const result = {};

	if (!list) {
		return result;
	}

	list.reduce((obj, node) => {
		if (key) {
			obj[node[key]] = node;

			return obj;
		}

		obj[node.id] = node;

		return obj;
	}, result);

	return result;
};

export const mergeBriefObjectsArrayToObjectsArray = (briefArray, fullArray, key = 'id') => {
	let combinedArray;

	if (briefArray && !fullArray) {
		combinedArray = [...briefArray];
	} else if (!briefArray && fullArray) {
		combinedArray = [...fullArray];
	} else {
		const normalizedFullArray = transformToNormalizedRecord(fullArray, key);

		const normalizedBriefArray = transformToNormalizedRecord(briefArray, key);

		const updatedUserTreeItem = {};

		for (let key in normalizedFullArray) {
			if (normalizedFullArray.hasOwnProperty(key)) {
				updatedUserTreeItem[key] = {
					...normalizedFullArray[key],
					...normalizedBriefArray[key],
				};
			}
		}

		combinedArray = Object.values({
			...normalizedFullArray,
			...normalizedBriefArray,
			...updatedUserTreeItem,
		});
	}

	return combinedArray;
};

export function getNestedPropertyValue(path, object) {
	return path.split('.').reduce((previous, current) => {
		return previous ? previous[current] : null;
	}, object || self);
}
