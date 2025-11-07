import { Ability } from '@casl/ability';
import store from '../../store/store';

export function defineAbilityFor(user) {
	let ability;

	if (!user || !user.roles) {
		return new Ability([]);
	}

	let permissions = [];

	if (user.roles.length > 0) {
		user.roles.forEach((role) => {
			let abilities = store.getters['applicationState/getPermissionsForRole'](role);
			permissions.push(...abilities);
		});
		permissions.sort((a, b) => {
			{
				return a.inverted === b.inverted ? 0 : a.inverted ? 1 : -1;
			}
		});
	} else {
		//Todo: fix issues
	}

	ability = new Ability(permissions);
	window.__ability__ = ability;

	return ability;
}
