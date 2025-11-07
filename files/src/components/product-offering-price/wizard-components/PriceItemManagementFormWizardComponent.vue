<template>
	<div>
		<entity-form
			ref="form"
			:details-fields-name="formConfigName"
			:action-override="actionOverride"
			:input-entity="priceItem"
			:default-values="defaultValues"
			:highlighted-fields="businessAction === 'version' ? highlights : null"
			wizard-mode
			permission-type="ProdOfferingPriceChargeItem"
			:draft-values="draftValues"
			@entity-updated-with-validators="$emit('priceItemUpdated', $event)"
		/>
		<div class="d-flex align-center">
			<secondary-button @click="previousStep">
				{{ $t('app.label.BACK') }}
			</secondary-button>
			<v-btn color="primary" class="ml-2" @click="createPrice">
				{{ $t('app.label.CREATE_ACTION') }}
			</v-btn>
		</div>
	</div>
</template>

<script>
import EntityForm from '../../commons/EntityForm';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'PriceItemManagementFormWizardComponent',
	components: { SecondaryButton, EntityForm },
	props: {
		productOffering: {
			type: Object,
		},
		priceItem: {
			type: Object,
		},
		actionOverride: {
			type: String,
		},
		priceChargeKey: {
			type: Object,
		},
		defaultValues: {
			type: Object,
		},
		isInstallments: {
			type: Boolean,
		},
		businessAction: {
			type: String,
		},
		draftValues: {
			type: Object,
		},
	},
	data() {
		return {
			formConfigName: 'formProductOfferingPriceItemWithoutInstallments',
			highlights: {
				amount: {
					class: 'yellow lighten-4',
				},
				appliedFrom: {
					class: 'yellow lighten-4',
				},
			},
		};
	},
	computed: {
		computedFormNameAction() {
			if (this.actionOverride === 'create') {
				return 'New';
			}
			if (this.actionOverride === 'edit') {
				return 'Edit';
			}
			return null;
		},
	},
	watch: {
		isInstallments: {
			handler(newValue, oldValue) {
				this.formConfigName = newValue
					? 'formProductOfferingPriceItemForWizard'
					: 'formProductOfferingPriceItemWithoutInstallmentsForWizard';
			},
			immediate: true,
		},
		priceChargeKey: {
			handler(newValue) {},
			deep: true,
			immediate: true,
		},
	},
	methods: {
		previousStep() {
			this.$refs.form.handleEntityChange();
			this.$emit('previousStep');
		},
		createPrice() {
			this.$refs.form.handleEntityChange();
			this.$emit('createPrice');
		},
	},
};
</script>

<style scoped></style>
