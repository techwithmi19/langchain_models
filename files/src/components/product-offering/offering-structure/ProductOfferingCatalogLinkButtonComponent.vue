<template>
	<entity-secure-button
		action="create"
		permission-type="ProdCatProdOffer"
		:label="$t('app.label.ADD_TO_CATALOG')"
		:disabled="!entityModifiable"
		:disabled-message="message"
		text
		color="primary"
		:icon-embedded="globalIcons.actions.add"
		@click="createProdCatProdOffer"
	/>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import EntitySecureButton from '../../commons/security/access-control/EntitySecureButton';

export default {
	name: 'ProductOfferingCatalogLinkButtonComponent',
	components: { EntitySecureButton },
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
		disabled: {
			type: Boolean,
		},
	},
	data: () => ({
		message: null,
		entityModifiable: false,
	}),
	computed: {
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedProductOfferingChangeRequest() {
			return this.getChangeRequestById(this.productOffering.changeRequestId);
		},
	},
	watch: {
		selectedChangeRequest: {
			handler(value) {
				this.entityModifiable = this.computedEntityModifiable();
			},
		},
		productOffering: {
			handler(value) {
				this.entityModifiable = this.computedEntityModifiable();
			},
		},
	},
	mounted() {
		this.entityModifiable = this.computedEntityModifiable();
	},
	methods: {
		isPOTLO(productOffering) {
			return this.getStoreReferenceValue('ProductOfferingTemplate', productOffering.templateId)[
				'isSaleableStandAlone'
			]
				? true
				: false;
		},

		computedEntityModifiable() {
			if (!this.isPOTLO(this.productOffering)) {
				this.message = this.$t('app.error.ONLY_TLO_CAN_BE_LINKED_TO_CATALOG');
				return false;
			}
			if (this.selectedChangeRequest) {
				this.message = null;
				//CR is selected
				if (!this.selectedChangeRequest.branch.isActive) {
					//Selected CR is in inactive branch
					if (this.computedProductOfferingChangeRequest.branch.isActive) {
						// Product Offering is active
						return true;
					} else {
						// Product Offering is not active
						if (this.computedProductOfferingChangeRequest.id !== this.selectedChangeRequest.id) {
							// Product Offering CR differs from selected one
							this.message = `Product Offering is not active and belongs to another Change Request (${this.computedProductOfferingChangeRequest.name})`;
							return false;
						} else {
							// Product Offering CR matches selected one
							return true;
						}
					}
				} else {
					//Selected CR is in active branch
					this.message = 'Selected Change Request belongs to active branch';
					return false;
				}
			} else {
				//CR is not selected
				this.message = 'Change Request is not selected';
				return false;
			}
		},
		createProdCatProdOffer() {
			this.$emit('createProdCatProdOffer');
		},
	},
};
</script>
