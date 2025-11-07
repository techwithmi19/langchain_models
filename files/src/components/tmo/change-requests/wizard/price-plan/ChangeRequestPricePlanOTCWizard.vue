<template>
	<entity-wizard
		ref="otcWizard"
		:steps="steps"
		:disabled-next="validateNext"
		:disabled-save="disableSave"
		@save="saveOTC"
		@create="saveOTC"
		@cancelClick="closeOTCPricingWizard"
	>
		<template v-slot:otcConfiguration="{ step }">
			<OTCConfigurationFormComponent
				ref="OTCPricingCreateComponent"
				:editOtc="editOtc"
				:step="step"
				:partner="partner"
				:existingOTCS="existingOTCS"
				:editOtcId="editOtcId"
				@otcFee="setOTCFee"
				@nextStepValidationChange="setValidateNext"
				@chipItems="setChipItems"
			/>
		</template>
		<template v-slot:otcTiers="{ step }">
			<TiersFormComponent
				ref="tiersFormscomponent"
				:otcFee="otcFee"
				:editOtc="editOtc"
				:editOtcId="editOtcId"
				:partner="partner"
				:step="step"
				:chipItems="modifyChips"
			/>
		</template>
		<template v-slot:otcExceptions="{ step }">
			<ExceptionsFormComponent
				ref="exceptionsFormComponent"
				:otcFee="otcFee"
				:editOtc="editOtc"
				:partner="partner"
				:editOtcId="editOtcId"
				:step="step"
				:chipItems="modifyChips"
				@disableSaveOTC="setDisableSave"
			/>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { OTC_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { mapGetters } from 'vuex';
import { cloneDeep, isEmpty } from 'lodash-es';
import Formatters from '@/utils/Formatters';
import moment from 'moment';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestPricePlanOTCWizard',
	components: {
		EntityWizard,
		TiersFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/TiersFormComponent'
			),
		ExceptionsFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/ExceptionsFormComponent'
			),
		OTCConfigurationFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/OTCConfigurationFormComponent'
			),
	},
	props: {
		editOtcId: {
			type: String,
		},
		editOtcName: {
			type: String,
		},
		partner: {
			type: Object,
		},
		existingOTCS: {
			type: Array,
		},
	},
	data() {
		return {
			otcFee: null,
			editOtc: null,
			modifyChips: [],
			steps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.OTC_FEE_CONFIGURATION'),
					name: OTC_CONFIG.OTC_CONFIGURATION,
					tabRestriction: TAB_RESTRICTION_KEYS.OTC_FEE_CONFIGURATION,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.OTC_FEE_TIERS'),
					name: OTC_CONFIG.OTC_TIERS,
					tabRestriction: TAB_RESTRICTION_KEYS.OTC_FEE_TIERS,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 3,
					title: this.$t('app.tab.tmo.OTC_FEE_EXCEPTIONS'),
					name: OTC_CONFIG.OTC_EXCEPTIONS,
					tabRestriction: TAB_RESTRICTION_KEYS.OTC_FEE_EXCEPTIONS,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
			validateNext: false,
			disableSave: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeSetByActionAndId', 'getChangeRequest']),
		...mapGetters('pricePlans', ['getPricePlanItems', 'getPricePlans']),
		...mapGetters('pricing', [
			'isModifyOTCPricePlan',
			'isModifyPricePlan',
			'getDataItems',
			'getPricePlanId',
		]),
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadByActionAndParentId',
			'getCurrentPartner',
		]),

		computedModifiedOtcFeeConfigurationById() {
			return this.getChangeSetPayloadByActionAndId(
				this.editOtcId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE
			);
		},
		computedModifiedOtcFeeTiersById() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.editOtcId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS
				) ?? {}
			);
		},
		computedModifiedOtcFeeById() {
			return (
				this.getChangeSetPayloadByActionAndParentId(
					this.editOtcId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY
				) ?? []
			);
		},
		computedModifiedTiersOtcFeeById() {
			return (
				this.getChangeSetPayloadByActionAndParentId(
					this.editOtcId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS
				) ?? []
			);
		},
		computedModifiedExceptionsOtcFeeById() {
			return (
				this.getChangeSetPayloadByActionAndParentId(
					this.editOtcId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS
				) ?? []
			);
		},

		computedModifiedOtcFeeExceptionsById() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.editOtcId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS
				) ?? {}
			);
		},
	},

	mounted() {
		if (this.editOtcId && !this.isModifyOTCPricePlan) {
			this.editOtc = this.getChangeSetByActionAndId(
				this.editOtcId,
				WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE
			)?.payload;
		}
	},
	methods: {
		setValidateNext(valid) {
			this.validateNext = !valid;
		},
		setDisableSave(disable) {
			this.disableSave = disable;
		},
		saveOTC() {
			const formRef = this.$refs.exceptionsFormComponent;
			if (formRef && !this.isModifyOTCPricePlan) {
				formRef.$refs.exceptionsCreateMode.save();
				this.postChangeRequest();
			} else {
				this.saveRates();
			}
			this.closeOTCPricingWizard();
		},
		postChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest?.id,
				entity: this.getChangeRequest,
			});
		},
		setChipItems(entity) {
			this.modifyChips = entity;
		},
		async saveRates() {
			const modifieldOtcFeePayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.ONE_TIME_CHARGES);
			const modifiedOtcFeeTiersPayload = this.getModifiedDataPayload(
				PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS
			);
			const modifiedOtcFeeExceptionsPayload = this.getModifiedDataPayload(
				PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS
			);

			const [payloadConfiguration, payloadTiers, payloadExceptions] = await Promise.all([
				!isEmpty(modifieldOtcFeePayload.modifiedPayload) &&
					this.updateModifiedRatePlan(
						modifieldOtcFeePayload.modifiedPayload,
						PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
						this.computedModifiedOtcFeeConfigurationById,
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE
					),
				!isEmpty(modifiedOtcFeeTiersPayload.modifiedPayload) &&
					this.updateModifiedRatePlan(
						modifiedOtcFeeTiersPayload.modifiedPayload,
						PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
						this.computedModifiedOtcFeeTiersById,
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS
					),
				!isEmpty(modifiedOtcFeeExceptionsPayload.modifiedPayload) &&
					this.updateModifiedRatePlan(
						modifiedOtcFeeExceptionsPayload.modifiedPayload,
						PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
						this.computedModifiedOtcFeeExceptionsById,
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS
					),
			]);

			let updatePayload = this.computedModifiedOtcFeeById?.find(
				(el) => el.payload.id === payloadConfiguration.id
			);

			if (updatePayload) {
				this.updateChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY, {
					...payloadConfiguration,
					parentId: payloadConfiguration.id,
					id: updatePayload?.payload?.id,
				});
			} else {
				if (payloadConfiguration) {
					this.addToChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY, {
						...payloadConfiguration,
						parentId: payloadConfiguration.id,
					});
				}
				if (!payloadConfiguration && this.computedModifiedOtcFeeById.length) {
					this.deleteChangeSetAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY);
				}
			}

			let updatePayloadTiers = this.computedModifiedTiersOtcFeeById?.find(
				(el) => el.payload.id === payloadTiers.id
			);

			if (updatePayloadTiers) {
				this.updateChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS, {
					...payloadTiers,
					parentId: payloadTiers.id,
					id: updatePayloadTiers?.payload?.id,
				});
			} else {
				if (payloadTiers) {
					this.addToChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS, {
						...payloadTiers,
						parentId: payloadTiers.id,
					});
				}
				if (!payloadTiers && this.computedModifiedTiersOtcFeeById.length) {
					this.deleteChangeSetAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS);
				}
			}

			let updatePayloadExceptions = this.computedModifiedExceptionsOtcFeeById?.find(
				(el) => el.payload.id === payloadExceptions.id
			);
			if (updatePayloadExceptions) {
				this.updateChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS, {
					...payloadExceptions,
					parentId: payloadExceptions.id,
					id: updatePayloadExceptions?.payload?.id,
				});
			} else {
				if (payloadExceptions) {
					this.addToChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS, {
						...payloadExceptions,
						parentId: payloadExceptions.id,
					});
				}
				if (!payloadExceptions && this.computedModifiedExceptionsOtcFeeById.length) {
					this.deleteChangeSetAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS);
				}
			}

			this.$store.dispatch('pricePlans/clearPricePlans');
			this.postChangeRequest();
		},
		async deleteChangeSetAction(action) {
			await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action,
				id: this.editOtcId,
			});
		},
		updateChangeSet(action, payload) {
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', {
					action,
					payload,
				})
				.then((_) => {
					this.handlePostChangeRequest();
				});
		},

		async updateModifiedRatePlan(preparedPayload, priceType, computedModifiedData, action) {
			const ratePlans = cloneDeep(computedModifiedData?.[priceType]) ?? [];
			const data = ratePlans.map((el) => {
				const rate = preparedPayload.find((rate) => rate.id === el.id);
				if (rate) {
					preparedPayload = preparedPayload.filter(({ id }) => id !== rate.id);
					return rate;
				}
				return el;
			});
			const payloadData = preparedPayload.map((item) => {
				return { ...item, otcFee: { id: this.editOtcId, name: this.editOtcName } };
			});
			const payload = {
				id: this.editOtcId,
				...this.getTariff,
				[priceType]: [...data, ...payloadData],
			};
			return payload;
		},
		addToChangeSet(action, payload) {
			this.$store
				.dispatch('changeRequest/addToChangeSet', {
					action,
					payload,
				})
				.then((_) => {
					this.handlePostChangeRequest();
				});
		},
		handlePostChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
		getModifiedDataPayload(priceType) {
			const rates = Object.values(this.getPricePlanItems(priceType));
			const modifiedPayload = rates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW);

			return { modifiedPayload };
		},
		setOTCFee(id) {
			this.otcFee = id;
		},
		closeOTCPricingWizard() {
			this.$emit('closeWizard');
			this.otcFee = null;
			this.editOtc = null;
		},
	},
};
</script>

<style scoped></style>
