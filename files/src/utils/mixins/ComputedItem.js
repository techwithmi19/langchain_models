export default {
	methods: {
		computedItem(item, path, param, isNotTakeFullLastValue) {
			if (item) {
				if (path.includes('.')) {
					let pathComponents = path.split('.');
					if (pathComponents.length > 0) {
						let result;
						if (item.item) {
							result = item.item;
						} else {
							result = item;
						}
						for (const [index, pathComponent] of pathComponents.entries()) {
							if (result && Array.isArray(result[pathComponent])) {
								if (result[pathComponent].length > 0) {
									if (index === pathComponents.length - 1 && !isNotTakeFullLastValue)
										result = result[pathComponent];
									else result = result[pathComponent][0];
								} else {
									return null;
								}
							} else {
								result = result ? result[pathComponent] : null;
							}
						}
						return result;
					}
				} else {
					if (item.item) {
						return item.item[path];
					} else {
						return item[path];
					}
				}
			} else {
				return null;
			}
		},
	},
};
