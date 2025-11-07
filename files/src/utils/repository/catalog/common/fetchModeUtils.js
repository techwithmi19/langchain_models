export default {
	makeFetchString(fetchMode, fetchId) {
		let fetchString = '';

		if (fetchMode === 'all') {
			fetchString = 'all=true';
		} else if (fetchMode === 'branch') {
			fetchString = 'branch=' + fetchId;
		} else if (fetchMode === 'cr') {
			fetchString = 'changeRequest=' + fetchId;
		} else if (fetchMode === 'master') {
			fetchString = '';
		} else if (fetchMode === 'mergedBranch') {
			fetchString = 'mergedBranch=' + fetchId;
		} else if (fetchMode === 'mergedChangeRequest') {
			fetchString = 'mergedChangeRequest=' + fetchId;
		} else {
			fetchString = 'all=true';
			// throw 'Fetch mode cannot be recognized';
		}
		return fetchString;
	},
};
