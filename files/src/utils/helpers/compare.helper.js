import moment from 'moment';
import { getNestedPropertyValue } from './transform.helper';

export function compareStrings(a, b) {
	if (a.toLowerCase() < b.toLowerCase()) {
		return -1;
	} else if (a.toLowerCase() > b.toLowerCase()) {
		return 1;
	}

	return 0;
}

export function compareNumbers(a, b) {
	return a - b;
}

// moment dates
export function isSameMomentDay(currentDay, comparedDay) {
	return (
		moment(currentDay).isSame(comparedDay, 'day') &&
		moment(currentDay).isSame(comparedDay, 'month') &&
		moment(currentDay).isSame(comparedDay, 'year')
	);
}

export function isAfterMomentDay(currentDay, comparedDay) {
	return (
		moment(currentDay).isAfter(comparedDay, 'day') &&
		moment(currentDay).isSameOrAfter(comparedDay, 'month') &&
		moment(currentDay).isSameOrAfter(comparedDay, 'year')
	);
}

export function isAllowedTab(tabs, restrictedTab) {
	const selectedTab = tabs?.find(
		(tabRestricted) => tabRestricted.name?.trim() === restrictedTab?.trim()
	);

	return !selectedTab?.disable;
}

export function getFirstElementFromSortedEntityList(
	sortedFieldName,
	sortDescendingOrder,
	entityList
) {
	if (!sortedFieldName) {
		return entityList[0];
	}
	if (sortDescendingOrder) {
		return entityList.sort((currentEntity, nextEntity) => {
			const currentEntityFieldValue = getNestedPropertyValue(sortedFieldName, currentEntity);
			const nextEntityFieldValue = getNestedPropertyValue(sortedFieldName, nextEntity);

			if (currentEntityFieldValue < nextEntityFieldValue) return 1;
			if (currentEntityFieldValue > nextEntityFieldValue) return -1;
			return 0;
		})[0];
	}
	return entityList.sort((currentEntity, nextEntity) => {
		const currentEntityFieldValue = getNestedPropertyValue(sortedFieldName, currentEntity);
		const nextEntityFieldValue = getNestedPropertyValue(sortedFieldName, nextEntity);

		if (currentEntityFieldValue > nextEntityFieldValue) return 1;
		if (currentEntityFieldValue < nextEntityFieldValue) return -1;
		return 0;
	})[0];
}
