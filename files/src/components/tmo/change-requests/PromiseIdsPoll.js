import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

let promiseIdsPoll = [];

export const generateUniqueId = () => {
	return new Promise((resolve, reject) => {
		if (promiseIdsPoll && promiseIdsPoll.length === 0) {
			RepositoryFactory.get('repoDictionary')
				.getUniqueId()
				.then(({ data: ids }) => {
					promiseIdsPoll = ids;
					resolve(promiseIdsPoll.shift());
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				});
			return;
		}
		resolve(promiseIdsPoll.shift());
	});
};
export const generateUniqueIdArray = (limit) => {
	return new Promise((resolve, reject) => {
		RepositoryFactory.get('repoDictionary')
			.getUniqueIdByLimit(limit)
			.then(({ data: ids }) => {
				resolve(ids);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
				reject(error);
			});
	});
};

export const getUniqueId = async () => {
	try {
		return await generateUniqueId();
	} catch (error) {
		EventBus.$emit('global-error', error);
	}
};
