<template>
	<div className="prices-form-component">
		<v-tabs v-model="currentTab" className="elevation-0" color="primary">
			<v-tabs-slider color="primary" />

			<v-tab @click="setCustomTabName(TAB_RESTRICTION_MRC)">{{ $t('app.tab.tmo.MRC') }}</v-tab>
			<v-tab v-if="!isITAPartner" @click="setCustomTabName(TAB_RESTRICTION_SUSPEND)">{{
				$t('app.tab.tmo.SUSPEND')
			}}</v-tab>
			<v-tab
				v-if="isMVNOCategory && !isITAPartner"
				@click="setCustomTabName(TAB_RESTRICTION_ACCESS)"
				>{{ $t('app.tab.tmo.ACCESS') }}</v-tab
			>
			<v-tab v-if="!isITAPartner" @click="setCustomTabName(TAB_RESTRICTION_COMBINED)">{{
				$t('app.tab.tmo.COMBINED_UNITS')
			}}</v-tab>

			<v-tabs-items v-model="currentTab">
				<v-tab-item>
					<mrc-price-form-component
						:configurationOffering="configurationOffering"
						:partnerPricePlan="partnerPricePlan"
						ref="mrcPriceForm"
						@disabledNext="$emit('disabledNext', $event)"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<suspend-price-form-component
						ref="suspendPriceForm"
						:partner="getCurrentPartner"
						:has-dormancy-fee="hasDormancyFee"
						:has-suspend-dormancy-fee="hasSuspendDormancyFee"
						@navigateToSuspendDormancyFee="handleSuspendDormancyLink"
					/>
				</v-tab-item>
				<v-tab-item v-if="isMVNOCategory && !isITAPartner">
					<access-price-form-component ref="accessPriceForm" />
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<combined-units-form-component ref="combinedUnits" />
				</v-tab-item>
			</v-tabs-items>
		</v-tabs>
	</div>
</template>

<script>
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICING_CATEGORY,
	FEE_TYPE_LEVEL,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { transformToCombinedUnitsPayload } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.helper';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'PriceFormComponentBilling',
	components: {
		MrcPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/mrc/MrcPriceFormComponent'
			),
		SuspendPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/suspend/SuspendPriceFormComponent'
			),
		AccessPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/access/AccessPriceFormComponent'
			),
		CombinedUnitsFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnitsFormComponent'
			),
	},
	props: {
		step: {
			type: Number,
		},
		partnerPricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			configurationOffering: null,
			currentTab: 0,
			TAB_RESTRICTION_ACCESS: TAB_RESTRICTION_KEYS.ACCESS,
			TAB_RESTRICTION_MRC: TAB_RESTRICTION_KEYS.MRC,
			TAB_RESTRICTION_SUSPEND: TAB_RESTRICTION_KEYS.SUSPEND,
			TAB_RESTRICTION_COMBINED: TAB_RESTRICTION_KEYS.COMBINED_UNITS,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
			'getChangeSet',
		]),
		...mapGetters('pricing', [
			'getPricePlanId',
			'isModifyPricePlan',
			'getPricePlanItems',
			'getDataItems',
			'getTariff',
		]),
		computedPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			);
		},
		computedModifiedMrcPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE
			);
		},
		computedDeletedMrcPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE
			);
		},
		computedModifiedSuspendPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE
			);
		},
		computedModifiedCombinedUnitsPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_COMBINED_UNITS
			);
		},
		computedDeletedSuspendPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE
			);
		},
		computedModifiedAccessPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ACCESS_RATE
			);
		},
		computedDeletedAccessPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_ACCESS_RATE
			);
		},
		isMVNOCategory() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			const categoryName =
				this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

			return categoryName === CATEGORY_NAMES.MVNO || categoryName === CATEGORY_NAMES.MVNO_IOT;
		},
		isOnlyMVNOCategory() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			const categoryName =
				this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

			return categoryName === CATEGORY_NAMES.MVNO;
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		hasDormancyFee() {
			const dormancyFee = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_DORMANCY_FEE);
			return !isEmpty(dormancyFee);
		},
		hasSuspendDormancyFee() {
			const suspendDormancyFee = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE
			);

			if (Array.isArray(suspendDormancyFee?.suspendDormancyFee)) {
				if (
					suspendDormancyFee?.suspendDormancyFee.some(
						(el) =>
							el.feeType === PRICE_PLAN_TYPE.SUSPEND && el.feeTypeLevel === FEE_TYPE_LEVEL.PARTNER
					)
				) {
					return 'Suspend';
				} else if (
					suspendDormancyFee?.suspendDormancyFee.some(
						(el) => el.feeType === PRICE_PLAN_TYPE.DORMANCY
					)
				) {
					return 'Dormancy';
				}
			}
			if (!isEmpty(suspendDormancyFee)) {
				return suspendDormancyFee.feeType === PRICE_PLAN_TYPE.DORMANCY ||
					(suspendDormancyFee.feeType === PRICE_PLAN_TYPE.SUSPEND &&
						suspendDormancyFee.feeTypeLevel === FEE_TYPE_LEVEL.PARTNER)
					? suspendDormancyFee.feeType === PRICE_PLAN_TYPE.SUSPEND
						? 'Suspend'
						: 'Dormancy'
					: null;
			}
			return null;
		},
	},
	watch: {
		computedPricePlanById: {
			handler(data) {
				this.configurationOffering = data;
			},
		},
		step: {
			async handler(nextStep, prevStep) {
				if (nextStep === 3 || prevStep === 3) {
					const pricingPayload = await this.preparePricingPayload();
					if (!isEmpty(pricingPayload)) {
						this.handlePricePlan(pricingPayload);
					}

					if (this.isModifyPricePlan) {
						this.updateChangeSetInModifiedMode();
					}
				}
			},
		},
	},
	mounted() {
		this.setCustomTabName(TAB_RESTRICTION_KEYS.MRC);
	},
	methods: {
		setCustomTabName(tabName) {
			this.$emit('setCustomTabNameBilling', tabName);
		},
		async preparePricingPayload() {
			const mrcPayload =
				this.$refs?.mrcPriceForm?.$refs.mrcPriceFormCreateMode?.prepareMrcPayload() ?? {};
			const access =
				this.$refs?.accessPriceForm?.$refs.accessPriceFormCreateMode?.prepareEntityFormPayload() ??
				{};
			const suspend =
				this.$refs?.suspendPriceForm?.$refs.suspendPriceFormCreateMode?.prepareEntityFormPayload() ??
				{};
			const combinedUnits =
				(await this.$refs?.combinedUnits?.$refs.createCombinedUnit?.prepareEntityFormPayload()) ??
				{};
			const accessPayload = !isEmpty(access) ? { access: access } : {};
			const suspendPayload = !isEmpty(suspend) ? { suspend: suspend } : {};
			const combinedUnitsPayload = !isEmpty(combinedUnits) ? { combinedUnits: combinedUnits } : {};

			return cloneDeep({
				...mrcPayload,
				...accessPayload,
				...suspendPayload,
				...combinedUnitsPayload,
			});
		},
		getModifiedPricePlanPayload(pricePlanType) {
			// todo refactor logic
			if (isEmpty(this.getPricePlanItems(pricePlanType))) {
				return {};
			}

			const rates = Object.values(this.getPricePlanItems(pricePlanType));
			const pricePlanModifiedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW)
				.map((rate) => {
					//delete rate.fakeId;

					return { ...rate };
				});

			const pricePlanDeletedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.DELETED)
				.map((rate) => ({ rateId: rate.id, validFrom: rate.validFrom }));

			return { pricePlanModifiedPayload, pricePlanDeletedPayload };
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
			const payload = {
				id: this.getPricePlanId,
				...this.getTariff,
				[priceType]: [...data, ...preparedPayload],
			};

			if (computedModifiedData.id) {
				await this.updateChangeSet(action, payload);
				return;
			}

			await this.addToChangeSet(action, payload);
		},
		async deleteRatePlan(preparedPayload, priceType, computedModifiedData, action) {
			const payload = {
				id: this.getPricePlanId,
				...this.getTariff,
				[priceType]: [...preparedPayload],
			};

			if (computedModifiedData.id) {
				await this.updateChangeSet(action, payload);
				return;
			}
			await this.addToChangeSet(action, payload);
		},
		async updateChangeSet(action, payload) {
			await this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action,
				payload,
			});
		},
		async addToChangeSet(action, payload) {
			await this.$store.dispatch('changeRequest/addToChangeSet', {
				action,
				payload,
			});
		},
		getModifiedDataPayload(priceType) {
			const rates = Object.values(this.getDataItems(priceType));
			const modifiedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW)
				.map((rate) => {
					if (PRICING_CATEGORY.STANDARD_PRICING === rate.pricingCategory) {
						return {
							id: rate.id,
							pricingCategory: rate.pricingCategory,
							pricing: rate.pricing,
							status: rate.status,
							validFrom: rate.validFrom,
						};
					}

					return omit(rate, ['chipId']);
				});

			const deletedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.DELETED)
				.map((rate) => ({ rateId: rate.id }));

			return { modifiedPayload, deletedPayload };
		},
		handlePricePlan(preparedPayload) {
			if (isEmpty(this.computedPricePlanById.id)) {
				const payload = {
					id: this.getPricePlanId,
					...this.getTariff,
					...preparedPayload,
				};
				this.$store
					.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						payload,
					})
					.then(() => this.handleResetPriceFormEntities());
				return;
			}

			if (this.computedPricePlanById.id) {
				const payload = cloneDeep({
					...this.computedPricePlanById,
					...preparedPayload,
					...this.getTariff,
				});
				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						payload,
					})
					.then(() => this.handleResetPriceFormEntities());
			}
		},
		updateChangeSetInModifiedMode() {
			const {
				pricePlanModifiedPayload: mrcModifiedPayload,
				pricePlanDeletedPayload: mrcDeletedPayload,
			} = this.getModifiedPricePlanPayload(PRICE_PLAN_TYPE.MRC);
			const {
				pricePlanModifiedPayload: suspendModifiedPayload,
				pricePlanDeletedPayload: suspendDeletedPayload,
			} = this.getModifiedPricePlanPayload(PRICE_PLAN_TYPE.SUSPEND);
			const {
				pricePlanModifiedPayload: accessModifiedPayload,
				pricePlanDeletedPayload: accessDeletedPayload,
			} = this.getModifiedPricePlanPayload(PRICE_PLAN_TYPE.ACCESS);
			const {
				pricePlanModifiedPayload: combinedUnitsModifiedPayload,
				pricePlanDeletedPayload: combinedUnitsDeletedPayload,
			} = this.getModifiedPricePlanPayload(PRICE_PLAN_TYPE.COMBINED_UNITS);

			Array.isArray(mrcModifiedPayload) &&
				this.handleModifiedPricePlan(mrcModifiedPayload, PRICE_PLAN_TYPE.MRC);
			!isEmpty(mrcDeletedPayload) &&
				this.handleDeletePricePlan(mrcDeletedPayload, PRICE_PLAN_TYPE.MRC);

			Array.isArray(suspendModifiedPayload) &&
				this.handleModifiedPricePlan(suspendModifiedPayload, PRICE_PLAN_TYPE.SUSPEND);
			!isEmpty(suspendDeletedPayload) &&
				this.handleDeletePricePlan(suspendDeletedPayload, PRICE_PLAN_TYPE.SUSPEND);

			Array.isArray(accessModifiedPayload) &&
				this.handleModifiedPricePlan(accessModifiedPayload, PRICE_PLAN_TYPE.ACCESS);
			!isEmpty(accessDeletedPayload) &&
				this.handleDeletePricePlan(accessDeletedPayload, PRICE_PLAN_TYPE.ACCESS);

			Array.isArray(combinedUnitsModifiedPayload) &&
				this.handleModifiedPricePlan(combinedUnitsModifiedPayload, PRICE_PLAN_TYPE.COMBINED_UNITS);
			!isEmpty(combinedUnitsDeletedPayload) &&
				this.handleDeletePricePlan(combinedUnitsDeletedPayload, PRICE_PLAN_TYPE.COMBINED_UNITS);
		},
		async handleModifiedPricePlan(preparedPayload, type) {
			const payload = {
				id: this.getPricePlanId,
				...this.getTariff,
				[type]: [...preparedPayload],
			};

			let action;
			let isPricePlanExistInChangeSet;

			if (type === PRICE_PLAN_TYPE.MRC) {
				action = WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE;
				isPricePlanExistInChangeSet = !!this.computedModifiedMrcPricePlanById.id;
			} else if (type === PRICE_PLAN_TYPE.SUSPEND) {
				action = WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE;
				isPricePlanExistInChangeSet = !!this.computedModifiedSuspendPricePlanById.id;
			} else if (type === PRICE_PLAN_TYPE.ACCESS) {
				action = WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ACCESS_RATE;
				isPricePlanExistInChangeSet = !!this.computedModifiedAccessPricePlanById.id;
			} else if (type === PRICE_PLAN_TYPE.COMBINED_UNITS) {
				action = WIZARD_ACTIONS.UPSERT_PRICE_PLAN_COMBINED_UNITS;
				isPricePlanExistInChangeSet = !!this.computedModifiedCombinedUnitsPricePlanById.id;
				payload.combinedUnits = payload.combinedUnits.map((item) => {
					return { ...transformToCombinedUnitsPayload(item), id: item.id, fakeId: item.fakeId };
				});
			}

			if (isEmpty(preparedPayload) && isPricePlanExistInChangeSet) {
				await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action,
					id: this.getPricePlanId,
					...this.getTariff,
				});

				return;
			}

			if (isEmpty(preparedPayload)) {
				return;
			}

			if (isPricePlanExistInChangeSet) {
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action,
					payload,
				});
			} else {
				await this.$store.dispatch('changeRequest/addToChangeSet', {
					action,
					payload,
				});
			}
		},
		async handleDeletePricePlan(preparedPayload, type) {
			const payload = {
				id: this.getPricePlanId,
				...this.getTariff,
				[type]: [...preparedPayload],
			};

			let action;
			let isPricePlanExistInChangeSet;

			if (type === PRICE_PLAN_TYPE.MRC) {
				action = WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE;
				isPricePlanExistInChangeSet = !!this.computedDeletedMrcPricePlanById.id;
			} else if (type === PRICE_PLAN_TYPE.SUSPEND) {
				action = WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE;
				isPricePlanExistInChangeSet = !!this.computedDeletedSuspendPricePlanById.id;
			} else if (type === PRICE_PLAN_TYPE.ACCESS) {
				action = WIZARD_ACTIONS.DELETE_PRICE_PLAN_ACCESS_RATE;
				isPricePlanExistInChangeSet = !!this.computedDeletedAccessPricePlanById.id;
			}

			if (isPricePlanExistInChangeSet) {
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action,
					payload,
				});
			} else {
				await this.$store.dispatch('changeRequest/addToChangeSet', {
					action,
					payload,
				});
			}
		},
		handleResetPriceFormEntities() {
			this.$refs?.mrcPriceForm?.$refs.mrcPriceFormCreateMode?.handleResetMrcEntities();
			this.$refs?.accessPriceForm?.$refs.accessPriceFormCreateMode?.handleResetEntities();
			this.$refs?.suspendPriceForm?.$refs.suspendPriceFormCreateMode?.handleResetEntities();
			this.$refs?.combinedUnits?.resetEntityDelta();
		},
		handleSuspendDormancyLink() {
			this.$emit('handleSuspendDormancyLink');
		},
	},
};
</script>

<style scoped></style>
