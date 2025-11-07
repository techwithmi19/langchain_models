<template>
	<entity-list
		ref="list"
		entity-table-config-name="headersProductOffering"
		entity-form-config-name="formProductOffering"
		entity-repository-name="repoProductOfferingTemplateProductOffering"
		:parent-entity-id="productOfferingTemplate.id"
		parent-entity-id-key="templateId"
		:parent-entity-change-request-id="productOfferingTemplate.changeRequestId"
		:allow-add-sub-entity-to-active-parent="true"
		:disable-fetch-mode-monitoring="false"
		temporal-entity-allow-delete-only-first-version
		entity-type="temporal"
		permission-type="ProductOffering"
		custom-creation-button
		:enable-draft-tabs="false"
	>
		<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
			<v-btn
				color="primary"
				:disabled="buttonDisabled || !allowed"
				@click="handleInitCreateProductOffering"
			>
				{{ $t('app.label.NEW_ACTION') }} {{ $t('app.entity.OFFERING') }}
			</v-btn>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '../../commons/EntityList';
import { ProductOfferingManagementUtils } from '@/components/product-offering/ProductOfferingManagementUtils';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ProductOfferingTemplateProductOfferingListComponent',
	components: {
		EntityList,
	},
	props: {
		productOfferingTemplate: {
			type: Object,
			required: true,
		},
	},
	mounted() {
		EventBus.$on('productOfferingTemplateProductOfferingCreated', (productOffering) => {
			this.$refs?.list?.fetch();
		});
	},
	methods: {
		handleInitCreateProductOffering() {
			ProductOfferingManagementUtils.initCreateProductOffering({
				template: this.productOfferingTemplate,
				event: 'productOfferingTemplateProductOfferingCreated',
			});
		},
	},
};
</script>

<style scoped></style>
