<template>
	<div>
		<entity-form
			details-fields-name="formChangeRequestServiceFeeChargeDate"
			:action-override="actionOverride"
			:input-entity="serviceFeeCharge"
			:default-values="computedDefaultValuesForDate"
			:dynamic-disabled-config="dynamicDisabledDateConfig"
			:min-date="computedMinDate"
			@entity-updated-field="handleEntityUpdated"
			disable-actions
		>
		</entity-form>
		<entity-form
			ref="serviceFeeCharge"
			details-fields-name="formChangeRequestServiceFeeCharge"
			:action-override="actionOverride"
			:input-entity="serviceFeeCharge"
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
import { PRICE_PLAN_MODE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';

export default {
	name: 'ServiceFeeChargeCreateComponent',
	components: {
		EntityForm,
	},
	props: {
		editServiceFeePricing: {
			type: Object,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			serviceFeeCharge: {},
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
			return this.editServiceFeePricing?.id ? 'edit' : 'create';
		},
		computedMinDate() {
			const minDate = moment(this.editServiceFeePricing?.validFrom).add(1, 'months');
			return moment(minDate).add(-1, 'days').format('YYYY-MM-DD');
		},
		computedDefaultValues() {
			return {
				glAccount: '50130055',
				glLineText: 'WaaS Fee',
				accountType: this.partner?.partnerCategory ?? this.upsertPartner?.partnerCategory,
			};
		},
		computedDefaultValuesForDate() {
			return {
				validFrom: this.isModifyPartner
					? this.editServiceFeePricing?.validFrom
					: moment().format('YYYY-MM-DD'),
			};
		},
		dynamicDisabledConfig() {
			return {
				prorate: (entity) =>
					entity.feeType !== 'OTC' &&
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) =>
						[ROLE_LIST.PCW_TAX_USER, ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)
					),
				taxCategoryCode: () =>
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) => [ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)),
				pricePlanCategory: () =>
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) => [ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)),
				feeType: () =>
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) =>
						[ROLE_LIST.PCW_TAX_USER, ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)
					),
				label: () =>
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) =>
						[ROLE_LIST.PCW_TAX_USER, ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)
					),
				overridePrice: () =>
					this.editServiceFeePricing?.action !== PRICE_PLAN_MODE.MODIFY &&
					!this.getUser?.roleNames?.some((item) =>
						[ROLE_LIST.PCW_TAX_USER, ROLE_LIST.PCW_ACCOUNTING_USER].includes(item)
					),
				accountType: () =>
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
		if (this.editServiceFeePricing?.id) {
			this.serviceFeeCharge = this.editServiceFeePricing;
			if (
				this.serviceFeeCharge?.hasOwnProperty('overridePrice') &&
				this.serviceFeeCharge?.overridePrice?.toLocaleString()?.indexOf('.') === -1
			) {
				this.serviceFeeCharge.overridePrice = `${this.serviceFeeCharge.overridePrice}.00`;
			}
			if (
				this.serviceFeeCharge?.hasOwnProperty('currentPrice') &&
				this.serviceFeeCharge?.currentPrice?.toLocaleString()?.indexOf('.') === -1
			) {
				this.serviceFeeCharge.currentPrice = `${this.serviceFeeCharge.currentPrice}.00`;
			}
		}
		this.$nextTick(() => {
			this.$refs?.serviceFeeCharge?.$refs?.observer?.validate()?.then(() => {
				this.$emit('validateEntityForm', false);
			});
		});
	},
	methods: {
		handleEntityUpdated({ formFieldValue, entity }) {
			if (formFieldValue === 'endDate') {
				this.entity = { ...this.editServiceFeePricing, ...this.entity, endDate: entity?.endDate };
			} else {
				this.entity = { ...cloneDeep(entity), endDate: this.entity?.endDate };
			}
			if (
				this.entity?.endDate === undefined &&
				this.editServiceFeePricing?.hasOwnProperty('endDate')
			) {
				this.entity.endDate = this.editServiceFeePricing?.endDate;
			}

			const formRef = this.$refs?.serviceFeeCharge;
			if (formFieldValue === 'accountType') {
				let partnerCategory = this.partner?.partnerCategory ?? this.upsertPartner?.partnerCategory;
				let accountTypeValidation =
					'required|checkAccountTypeWithPartnerCategory:' + partnerCategory.id;
				formRef.editFieldConfiguration('accountType', 'vee', accountTypeValidation, false);
			}
			if (formFieldValue === 'feeType') {
				let currentValue = entity?.currentPrice;
				let prorate = 'F';
				let invoiceDescription = 'Professional Services - Recurring';
				let priceValidation = 'between:1,10000000|decimal:2';
				if (entity.feeType === 'OTC') {
					currentValue = null;
					prorate = null;
					invoiceDescription = 'Professional Services - OTC';
					priceValidation = 'required|between:1,10000000|decimal:2';
				}
				if (entity.feeType === 'MRC') {
					currentValue = '100.00';
				}

				this.entity.prorate = prorate;
				formRef.simpleSetter('currentPrice', currentValue);
				formRef.simpleSetter('prorate', prorate);
				formRef.simpleSetter('invoiceDescription', invoiceDescription);
				formRef.editFieldConfiguration('overridePrice', 'vee', priceValidation, false);
			}

			this.$nextTick(() => {
				this.$refs?.serviceFeeCharge?.$refs?.observer?.validate()?.then((valid) => {
					this.$emit('validateEntityForm', valid);
				});
			});
		},
		async SaveServiceFeeCharge() {
			if (this.entity?.hasOwnProperty('overridePrice') && this.entity?.overridePrice === '') {
				this.entity.overridePrice = null;
			}
			let payload;
			if (
				!this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE)
					?.flatMap((item) => item?.id)
					?.includes(this.editServiceFeePricing?.id)
			) {
				await generateUniqueId().then((uniqueId) => {
					let payloadCreate = {
						...this.entity,
						id:
							this.editServiceFeePricing?.action === PRICE_PLAN_MODE.MODIFY
								? this.editServiceFeePricing?.id
								: uniqueId,
						action:
							this.editServiceFeePricing?.action === PRICE_PLAN_MODE.MODIFY
								? PRICE_PLAN_MODE.MODIFY
								: PRICE_PLAN_MODE.CREATE,
						validFrom: this.isModifyPartner
							? this.editServiceFeePricing?.validFrom
							: moment().format('YYYY-MM-DD'),
						endDate: this.entity?.endDate,
						attr2Val:
							this.editServiceFeePricing?.feeType === 'MRC'
								? this.editServiceFeePricing?.tariffId
								: this.editServiceFeePricing?.otcId,
						attr3Val: this.editServiceFeePricing?.sequenceId,
					};
					payload = payloadCreate;

					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE,
							payload: payloadCreate,
						})
						.then(() => {
							this.postChangeRequest();
						});
				});
			} else {
				let payloadEdit = {
					...this.entity,
					id: this.editServiceFeePricing.id,
					validFrom: this.isModifyPartner
						? this.editServiceFeePricing?.validFrom
						: moment().format('YYYY-MM-DD'),
					attr2Val:
						this.editServiceFeePricing?.feeType === 'MRC'
							? this.editServiceFeePricing?.tariffId
							: this.editServiceFeePricing?.otcId,
					attr3Val: this.editServiceFeePricing?.sequenceId,
				};
				payload = payloadEdit;
				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE,
						payload: payloadEdit,
					})
					.then(() => {
						this.postChangeRequest();
					});
			}

			if (this.isModifyPartner) {
				let fakeId = this.editServiceFeePricing?.fakeId;
				if (!this.editServiceFeePricing?.fakeId) {
					const existingServiceFeeList = this.getPricePlanItems(PRICE_PLAN_TYPE.SERVICE_FEE);
					fakeId = Object.keys(existingServiceFeeList).filter(
						(item) =>
							existingServiceFeeList[item].validFrom === this.editServiceFeePricing.validFrom
					)?.[0];
				}
				let selectedServiceFee = cloneDeep(
					this.getPricePlanSelectedItemById(PRICE_PLAN_TYPE.SERVICE_FEE, fakeId)
				);

				if (!selectedServiceFee?.hasOwnProperty('serviceFeeChargesInfoResultElements'))
					selectedServiceFee.serviceFeeChargesInfoResultElements = [];
				const index = selectedServiceFee?.serviceFeeChargesInfoResultElements?.findIndex(
					(item) => item.id === payload.id
				);
				if (index !== -1) selectedServiceFee.serviceFeeChargesInfoResultElements[index] = payload;
				else selectedServiceFee.serviceFeeChargesInfoResultElements.push(payload);

				this.$store.dispatch('pricing/updatePricePlanItemData', {
					type: PRICE_PLAN_TYPE.SERVICE_FEE,
					payload: selectedServiceFee,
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
