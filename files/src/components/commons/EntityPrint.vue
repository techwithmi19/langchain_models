<template>
	<entity-dialog
		v-if="showPrintDialog"
		v-model="showPrintDialog"
		:title="$t(loading ? 'app.label.CONFIGURATION_PRINT_LOADING' : 'app.label.CONFIGURATION_PRINT')"
		@close="cancelPrint"
		width="400"
	>
		<entity-form
			v-if="!loading"
			ref="pricePlanConfigurationForm"
			details-fields-name="formPrintPartner"
			:input-entity="inputEntity"
			action-override="create"
			:create-button-name="$t('app.dynamic.buttonNames.Print')"
			@entityCreationDelegate="handleEntityCreate"
			@entitySavingDelegate="handleEntityCreate"
			@actionDiscardCreateEditEntity="cancelPrint"
		/>
		<tmo-loader v-else :loading="loading" bigger />
	</entity-dialog>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityDialog from './EntityDialog';
import TmoLoader from '@/components/commons/tmo/TmoLoader';

export default {
	name: 'EntityDelete',

	components: { EntityDialog, EntityForm, TmoLoader },
	props: {
		showPrintDialog: {
			type: Boolean,
		},
		partnerId: {
			type: String,
		},
		partnerName: {
			type: String,
		},
	},
	data() {
		return {
			inputEntity: null,
			loading: false,
		};
	},
	computed: {},
	methods: {
		cancelPrint() {
			this.inputEntity = null;
			this.$emit('close');
		},
		handleEntityCreate(entity) {
			let namesList = [];
			if (entity) {
				for (let key of Object.keys(entity)) {
					if (entity[key]) {
						namesList.push(key);
					}
				}
			}
			if (namesList.length) {
				this.loading = true;
				RepositoryFactory.get('repoPartnerPrint')
					.getPartnerPrint(this.partnerId, namesList.toString())
					.then(({ headers, data }) => {
						const header = headers['content-disposition'].split('filename=')[1].split(';')[0];
						const url = window.URL.createObjectURL(new Blob([data]));
						const link = document.createElement('a');
						link.href = url;
						const fileName = header || this.partnerName;
						link.setAttribute('download', fileName.replace(/"/g, ''));
						document.body.appendChild(link);
						link.click();
						URL.revokeObjectURL(url);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.$emit('close');
						this.loading = false;
					});
			} else {
				EventBus.$emit('global-error', 'you need to select at least one filter ');
			}
		},
	},
};
</script>

<style scoped></style>
