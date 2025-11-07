<template>
	<div>
		<entity-list
			ref="list"
			entity-name="Price Statement"
			entity-short-name="Price Statement"
			entity-route-name="price-statement-tab"
			permission-type="ProdOfferingPricePolicyStatement"
			entity-type="immutable"
			:hide-title="hideTitle"
			custom-creation-button
			:enable-draft-tabs="false"
			disable-router-link
			item-no-edit
			@entityListEntityDeleted="entityDeleted"
		>
			<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
				<v-btn color="primary" :disabled="buttonDisabled || !allowed" @click="dialog = true">
					{{ $t('app.label.NEW_PRICE_STATEMENT') }}
				</v-btn>
			</template>
		</entity-list>

		<entity-dialog
			v-if="dialog"
			v-model="dialog"
			:width="500"
			entity-type="ProdOfferingPricePolicyStatement"
			action="new"
			@close="discard"
		>
			<price-policy-statement-form-component
				v-if="dialog"
				@entity-created="entityCreated"
				@discard="discard"
			/>
		</entity-dialog>
	</div>
</template>
<script>
import EntityList from '../../commons/EntityList';
import PricePolicyStatementFormComponent from './components/PricePolicyStatementFormComponent';
import EntityDialog from '@/components/commons/EntityDialog';

export default {
	name: 'PricePolicyStatementListComponentNew',
	components: {
		EntityDialog,
		EntityList,
		PricePolicyStatementFormComponent,
	},
	props: {
		hideTitle: Boolean,
	},
	data: () => ({
		dialog: false,
	}),
	methods: {
		entityCreated() {
			this.$refs.list.fetch();
			this.dialog = false;
			//		this.$store.dispatch('catalog/refreshPricePolicyStatements');
		},
		entityDeleted() {
			this.$refs.list.fetch();
			//	this.$store.dispatch('catalog/refreshPricePolicyStatements');
		},
		discard() {
			this.dialog = false;
		},
	},
};
</script>
