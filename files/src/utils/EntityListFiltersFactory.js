const _entityListComponentFilters = {};

export const EntityListFiltersFactory = {
	get: (componentName) => {
		return _entityListComponentFilters[componentName];
	},
};
