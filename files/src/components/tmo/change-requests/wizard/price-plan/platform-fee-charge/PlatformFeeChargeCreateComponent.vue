<template>
	<div>
		<entity-form
			details-fields-name="formChangeRequestPlatformFeeChargeDate"
			:action-override="actionOverride"
			:input-entity="platformFeeCharge"
			:default-values="computedDefaultValuesForDate"
			:dynamic-disabled-config="dynamicDisabledDateConfig"
			:min-date="computedMinDate"
			@entity-updated-field="handleEntityUpdated"
			disable-actions
		>
		</entity-form>
		<entity-form
			ref="platformFeeCharge"
			details-fields-name="formChangeRequestPlatformFeeCharge"
			:action-override="actionOverride"
			:input-entity="platformFeeCharge"
			:default-values="computedDefaultValues"
			:default-values-locked="false"
			:dynamic-disabled-config="dynamicDisabledConfig"
			disable-actions
			@entity-updated-field="handleEntityUpdated"
		>
		</entity-form>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { isEmpty } from 'lodash-es';
import cloneDeep from 'lodash-es/cloneDeep';
import { generateUniqueId } from '../../../PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { mapGetters } from 'vuex';
import moment from 'moment-timezone';
import { PRICE_PLAN_MODE, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';
export default {
	name: 'PlatformFeeChargeCreateComponent',
	components: {
		EntityForm,
	},
	props: {
		editPlatformFeePricing: {
			type: Object,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			platformFeeCharge: {},
			entity: {},
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getCurrentPartner',
		]),
		...mapGetters('pricing', ['getPricePlanSelectedItemById', 'getPricePlanItems']),
		...mapGetters('applicationState', ['getUser']),
		actionOverride() {
			return isEmpty(this.editPlatformFeePricing?.id) ? 'create' : 'edit';
		},
		computedMinDate() {
			const minDate = moment(this.editPlatformFeePricing?.validFrom).add(1, 'months');
			return moment(minDate).add(-1, 'days').format('YYYY-MM-DD');
		},
		computedDefaultValues() {
			return {
				glAccount: '50130062',
				glLineText: 'WaaS Fee',
				feeType: 'MRC',
				planName: 'WaaS Fee',
				invoiceDescription: 'Service Fee Subscriber Count',
				prorate: 'F',
			};
		},
		computedDefaultValuesForDate() {
			return {
				validFrom: this.isModifyPartner
					? this.editPlatformFeePricing?.validFrom
					: moment().format('YYYY-MM-DD'),
			};
		},
		dynamicDisabledConfig() {
			return {
				prorate: (entity) => entity.feeType !== 'OTC',
				taxCategoryCode: () =>
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) => [ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)),
				price: () =>
					!this.getUser?.roleNames?.some((item) =>
						[ROLE_LIST.PCW_TAX_USER, ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)
					),
			};
		},
		dynamicDisabledDateConfig() {
			return {
				endDate: () =>
					this.isModifyPartner &&
					!this.getUser?.roleNames?.some((item) =>
						[ROLE_LIST.PCW_TAX_USER, ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)
					),
			};
		},
		upsertPartner() {
			return this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
	},
	mounted() {
		if (this.editPlatformFeePricing?.id) {
			this.platformFeeCharge = this.editPlatformFeePricing;
		}
		this.$nextTick(() => {
			this.$refs?.platformFeeCharge?.$refs?.observer?.validate()?.then((valid) => {
				this.$emit('validateEntityForm', valid);
			});
		});
	},
	methods: {
		handleEntityUpdated({ formFieldValue, entity }) {
			if (formFieldValue === 'endDate') {
				this.entity = { ...this.editPlatformFeePricing, ...this.entity, endDate: entity?.endDate };
			} else {
				this.entity = { ...cloneDeep(entity), endDate: this.entity?.endDate };
			}
			if (
				this.entity?.endDate === undefined &&
				this.editPlatformFeePricing?.hasOwnProperty('endDate')
			) {
				this.entity.endDate = this.editPlatformFeePricing?.endDate;
			}
			this.$nextTick(() => {
				this.$refs?.platformFeeCharge?.$refs?.observer?.validate()?.then((valid) => {
					this.$emit('validateEntityForm', valid);
				});
			});
		},
		async savePlatformFeeCharge() {
			let payload;
			if (
				!this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE)
					?.flatMap((item) => item?.id)
					?.includes(this.editPlatformFeePricing?.id)
			) {
				await generateUniqueId().then((uniqueId) => {
					let payloadCreate = {
						...this.entity,
						id:
							this.editPlatformFeePricing?.action === PRICE_PLAN_MODE.MODIFY
								? this.editPlatformFeePricing?.id
								: uniqueId,
						action:
							this.editPlatformFeePricing?.action === PRICE_PLAN_MODE.MODIFY
								? PRICE_PLAN_MODE.MODIFY
								: PRICE_PLAN_MODE.CREATE,
						validFrom: this.isModifyPartner
							? this.editPlatformFeePricing?.validFrom
							: moment().format('YYYY-MM-DD'),
						endDate: this.entity?.endDate,
					};
					payload = payloadCreate;
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE,
							payload: payloadCreate,
						})
						.then(() => {
							this.postChangeRequest();
						});
				});
			} else {
				const entity = isEmpty(this.entity)
					? { ...this.editPlatformFeePricing, ...this.entity }
					: this.entity;
				let payloadEdit = {
					...entity,
					id: this.editPlatformFeePricing.id,
					validFrom: this.isModifyPartner
						? this.editPlatformFeePricing?.validFrom
						: moment().format('YYYY-MM-DD'),
				};
				payload = payloadEdit;
				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE,
						payload: payloadEdit,
					})
					.then(() => {
						this.postChangeRequest();
					});
			}
			if (this.isModifyPartner) {
				let fakeId = this.editPlatformFeePricing?.fakeId;
				if (!this.editPlatformFeePricing?.fakeId) {
					const existingPlatformFeeList = this.getPricePlanItems(PRICE_PLAN_TYPE.PLATFORM_FEE);
					fakeId = Object.keys(existingPlatformFeeList).filter(
						(item) =>
							existingPlatformFeeList[item].validFrom === this.editPlatformFeePricing.validFrom
					)?.[0];
				}
				let selectedPlatformFee = cloneDeep(
					this.getPricePlanSelectedItemById(PRICE_PLAN_TYPE.PLATFORM_FEE, fakeId)
				);

				if (!selectedPlatformFee?.hasOwnProperty('platformFeeChargesInfoResultElements'))
					selectedPlatformFee.platformFeeChargesInfoResultElements = [];
				const index = selectedPlatformFee?.platformFeeChargesInfoResultElements?.findIndex(
					(item) => item.id === payload.id
				);
				if (index !== -1) selectedPlatformFee.platformFeeChargesInfoResultElements[index] = payload;
				else selectedPlatformFee.platformFeeChargesInfoResultElements.push(payload);

				this.$store.dispatch('pricing/updatePricePlanItemData', {
					type: PRICE_PLAN_TYPE.PLATFORM_FEE,
					payload: selectedPlatformFee,
				});
			}
		},
		postChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest?.id,
				entity: this.getChangeRequest,
			});
		},
	},
};
</script>

<style scoped></style>
