import { v4 as uuidv4 } from 'uuid';
import { EventBus } from '@/plugins/event-bus';
import router from '@/router/router';
import store from '@/store/store';

function initCreateProductOffering({ template, tangibleProduct, event }) {
	let uuid = uuidv4();

	let events = {
		entityCreated: 'handleComplete',
		actionDiscardCreateEditEntity: 'handleCancel',
	};

	let props = {};

	if (template) {
		props['template'] = template;
	}

	if (tangibleProduct) {
		props['tangibleProduct'] = tangibleProduct;
	}

	if (events) {
		props['creationEvent'] = event;
	}

	store
		.dispatch('applicationState/addGlobalSubTab', {
			routeName: 'new-entity',
			entityType: 'ProductOffering',
			action: 'create',
			actionNameLocalizationKey: 'app.label.CREATION',
			componentName: 'ProductOfferingCreationWizardNew',
			componentKey: uuid,
			componentEvents: events,
			componentProps: props,
		})
		.then((_) => {
			router.push({
				name: 'new-entity',
				params: {
					id: uuid,
				},
			});
		})
		.catch((error) => {
			EventBus.$emit('global-error', error);
		});
}

export const ProductOfferingManagementUtils = {
	initCreateProductOffering: initCreateProductOffering,
};
