<template>
	<div class="change-request-price-plan-form-component">
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<v-tabs v-model="currentTab" class="elevation-0" color="primary" @change="handleChangeTab">
			<v-tabs-slider />

			<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.SUSPEND_DORMANCY_FEE') }}</v-tab>
			<v-tab>{{ $t('app.tab.tmo.TLO_PRICING') }}</v-tab>
			<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.SLO_PRICING') }}</v-tab>
			<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.BULK_LOAD') }}</v-tab>
			<v-tab v-if="!isITAPartner && showLegacyRoaming">{{ $t('app.tab.tmo.ROAMING_RATES') }}</v-tab>
			<v-tab v-if="isITAPartner">{{ $t('app.tab.tmo.ITA_IMSI_SETTINGS') }}</v-tab>
			<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.ONE_TIME_CHARGES') }}</v-tab>
			<v-tab v-if="!isITAPartner && isModifyPartner && showIrg">{{
				$t('app.tab.tmo.IRG_PRICING')
			}}</v-tab>
			<v-tab v-if="!isITAPartner && showServiceFee">{{
				$t('app.tab.tmo.CONFIGURE_SERVICE_FEE_CHARGES')
			}}</v-tab>
			<v-tab v-if="!isITAPartner && showPlatformFee">{{
				$t('app.tab.tmo.PLATFORM_FEE_CHARGES')
			}}</v-tab>
			<v-tabs-items v-model="currentTab">
				<v-tab-item v-if="!isITAPartner">
					<suspend-dormancy-fee-component
						ref="suspendDormancyFee"
						:partner="partner"
						:has-suspend-fee="hasSuspendDormancyFee"
						@navigateToTloPricing="handleNavigateToTloPricing"
					></suspend-dormancy-fee-component>
				</v-tab-item>
				<v-tab-item>
					<tlo-price-plan-form-component
						ref="pricePlanComponent"
						:partner-price-plans="partnerPricePlans"
						:loading-table="loadingTable"
						:error-array="errorArray"
						@navigateToPricePlanWizard="handleNavigateToPricePlanWizard"
						@refreshDataTableData="handleRefreshDataTableData"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<slo-price-plan-form-component
						:error-array="errorArray"
						@openSloPricingWizard="openSloPricingWizard"
						@allSlosPricePlan="allSlosPricePlan"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<change-request-bulk-load-tab-component
						:error-array="errorArray"
						:step="step"
						@openSloPricingWizard="openSloPricingWizard"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner && showLegacyRoaming">
					<roaming-rates-mode-component
						:has-dormancy-fee="hasDormancyFee"
						:has-suspend-fee="hasSuspendFee"
						ref="roamingRatesForm"
					/>
				</v-tab-item>
				<v-tab-item v-if="isITAPartner">
					<ita-imsi-settings-component
						:partner-price-plans="partnerPricePlans"
						:partner-imsi-settings="partnerImsiSettings"
						:partner="partner"
						ref="itaImsiSettingsForm"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<one-time-charge-component
						ref="oneTimeChargeComponent"
						:partner="partner"
						@navigateToOTC="navigateToOTC"
						@editOtc="editOtc"
						@existingOTCS="existingOTCS"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner && isModifyPartner && showIrg">
					<irg-pricing-component
						@navigateToIrgPricingWizard="handleNavigateToIrgPricingWizard"
					></irg-pricing-component>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner && showServiceFee">
					<service-fee-charge-component
						ref="serviceFeeChargeComponent"
						:partner="partner"
						@navigateToServiceFee="navigateToServiceFee"
						@editServiceFee="editServiceFee"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner && showPlatformFee">
					<platform-fee-charge-component
						ref="serviceFeeChargeComponent"
						:partner="partner"
						@navigateToPlatformFee="navigateToPlatformFee"
						@editPlatformFee="editPlatformFee"
					/>
				</v-tab-item>
			</v-tabs-items>
		</v-tabs>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import isEqual from 'lodash-es/isEqual';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { isEmpty, cloneDeep } from 'lodash-es';
import { SimpleObject } from '@/models/SimpleObject.model';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import {
	IMSI_PRICE_PLAN_TYPE,
	SUSPEND_DORMANCY_CONFIGURATION_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';

export default {
	name: 'ChangeRequestPricePlanFormComponent',
	components: {
		TmoProgressLinear,
		SuspendDormancyFeeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SuspendDormancyFeeComponent'
			),
		TloPricePlanFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/TloPricePlanFormComponent'
			),
		SloPricePlanFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SloPricePlanFormComponent'
			),
		RoamingRatesModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/RoamingRatesModeComponent'
			),
		ItaImsiSettingsComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/ItaImsiSettingsComponent'
			),
		OneTimeChargeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/OneTimeChargeComponent'
			),
		ServiceFeeChargeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/ServiceFeeChargeComponent'
			),
		PlatformFeeChargeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/PlatformFeeChargeComponent'
			),
		IrgPricingComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/IrgPricingComponent'
			),
		ChangeRequestBulkLoadTabComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-bulk-load/ChangeRequestBulkLoadTabComponent'
			),
	},
	props: {
		defaultValues: {
			type: Array,
		},
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			pricePlanNotFetched: true,
			loadingTable: false,
			partnerPricePlans: [],
			partnerImsiSettings: {},
			defaultPriceValues: [],
			alreadyFetchTlos: [],
			currentTab: 0,
			loadingPriceValues: false,
			hasSuspendFee: false,
			firstFetch: true,
			hasDormancyFee: false,
			hasSuspendDormancyFee: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getSaveDraft',
			'getCurrentStep',
			'getCurrentPartner',
			'getAllPricePlanPayloads',
			'getChangeRequestLoading',
			'getChangeSetPayloadsByAction',
			'getActionsByName',
		]),
		...mapGetters('wizardState', ['getPricingErrors']),
		...mapGetters('pricing', ['getRatingAccountNum', 'getRbmBillingAccountNum', 'getFilePrefix']),
		...mapGetters('config', ['getSystemInfo']),
		errorArray() {
			return Array.from(this.getPricingErrors);
		},
		stepLoading() {
			return this.getCurrentStep === 5 && this.getChangeRequestLoading;
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		showLegacyRoaming() {
			return this.getSystemInfo.roamingRatesDisplayLegacyView === 'true';
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
		upsertPricePlans() {
			return this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
		},
		changeRequest() {
			return this.getChangeRequest;
		},
		showServiceFee() {
			return (
				(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.waasPartner ||
					this.getCurrentPartner?.waasPartner) &&
				this.getSystemInfo?.sfcEnabled === 'true'
			);
		},
		showPlatformFee() {
			return (
				(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.waasPartner ||
					this.getCurrentPartner?.waasPartner) &&
				this.getSystemInfo?.toggleInfo?.toggleConfig.find((el) => el.key === 'PLATFORM_FEE_CHARGE')
					?.value
			);
		},
		showIrg() {
			return this.getSystemInfo?.irgEnabled === 'true';
		},
	},
	watch: {
		partner: {
			handler() {
				if (this.partner && this.pricePlanNotFetched) {
					if (this.$refs.pricePlanComponent) this.$refs.pricePlanComponent.loading = true;
					this.fetch();
				}
			},
		},
		upsertPricePlans: {
			async handler() {
				if (!isEmpty(this.defaultPriceValues)) {
					this.defaultPriceValues = await this.fetchValuesPriceTloBrand();
				}
			},
		},
		step: {
			async handler(nextStep, prevStep) {
				if (nextStep === 5) {
					const suspendFee = this.getChangeSetPayloadByAction(
						WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
					);
					const dormancyFee = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_DORMANCY_FEE);
					this.checkSuspendAndDormancyFees(suspendFee, dormancyFee);
					this.setCustomTabName(this.currentTab);
				}
				this.$store.dispatch('changeRequest/setIsPricePlan', false);
				// to do refactor, use getCurrentStep instead of input property
				if (nextStep === 5 || prevStep === 5) {
					if (this.isITAPartner) {
						this.currentTab = 1;
					}
					if (nextStep === 5) {
						this.$store.dispatch('pricing/setRbmBillingAccountNum', {
							rbmBillingAccountNum: this.partner?.rbmBillingAccountNbr,
						});
						const upsertSuspendFee = this.getChangeSetPayloadByAction(
							WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
						);
						if (upsertSuspendFee?.id) {
							this.$store.dispatch('pricing/setSuspendFeeId', {
								suspendFeeId: upsertSuspendFee?.id,
							});
						}
					}
					if (this.partner && this.pricePlanNotFetched) {
						if (this.$refs.pricePlanComponent) this.$refs.pricePlanComponent.loading = true;
						this.fetch();
					}

					if (
						this.$refs.suspendDormancyFee &&
						isEmpty(this.getAllPricePlanPayloads.filter((plan) => plan.suspend))
					) {
						this.$refs.suspendDormancyFee.$refs.suspendDormancyFee?.handleUpdateSuspendDormancyFee();
					}

					if (this.$refs.suspendFeeRoamingRatesForm && !this.hasDormancyFee) {
						this.$refs.suspendFeeRoamingRatesForm.$refs.suspendFeeRoamingRatesForm.handleUpdateSuspendFeeAndRoamingRates();
					}
					if (this.$refs.roamingRatesForm && !this.hasDormancyFee) {
						this.$refs.roamingRatesForm.$refs.roamingRatesForm.handleUpdateSuspendFeeAndRoamingRates();
					}

					if (this.$refs.dormancyFee && !this.hasSuspendFee) {
						this.$refs.dormancyFee.$refs.dormancyFee.handleUpdateDormancyFee();
					}

					if (prevStep === 5) {
						this.$emit('setCustomTabName', null);
						if (this.$refs.bulkInternationalCountryLoadComponent) {
							this.$refs.bulkInternationalCountryLoadComponent?.handleUpdateBulkInternational();
						}
						if (this.$refs.bulkIrgLoadComponent) {
							this.$refs.bulkIrgLoadComponent?.handleUpdateBulkIrg();
						}
						if (this.isITAPartner) {
							const upsertPlan =
								this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
							if (this.getFilePrefix && this.partnerPricePlans.length && !upsertPlan.length) {
								const payload = cloneDeep(
									this.partnerPricePlans.filter(
										(plan) => plan.defaultPlan === true || plan.defaultPlan === 'T'
									)[0]
								);
								if (payload) {
									payload.filePrefix = this.getFilePrefix;
									this.$store.dispatch('changeRequest/addToChangeSet', {
										action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
										payload: payload,
									});
								}
							}
							this.handlePostChangeRequest();
						}
					}
				}
			},
		},
		currentTab: {
			async handler(nextStep) {
				const suspendFee = this.getChangeSetPayloadByAction(
					WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
				);
				this.setCustomTabName(nextStep);
				const dormancyFee = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_DORMANCY_FEE);

				this.checkSuspendAndDormancyFees(suspendFee, dormancyFee);

				if (this.firstFetch && !this.defaultPriceValues.length && nextStep === 3) {
					this.firstFetch = false;
					this.defaultPriceValues = await this.fetchValuesPriceTloBrand();
				}
			},
		},
		getSaveDraft(isSaveDraftAction) {
			if (isSaveDraftAction && this.getCurrentStep === 5 && !this.hasDormancyFee) {
				this.$refs.suspendFeeRoamingRatesForm?.$refs.suspendFeeRoamingRatesForm.handleUpdateSuspendFeeAndRoamingRates(
					false
				);
			}
		},
	},
	methods: {
		fetch() {
			if (this.partner?.id) {
				this.loadingTable = true;
				RepositoryFactory.get('repoPricePlans')
					.list({ parentId: this.partner.id })
					.then(async ({ data: pricePlans }) => {
						pricePlans = pricePlans?.map((item) => {
							return { ...item, name: item?.tariffDesc ?? item?.name };
						});
						this.partnerPricePlans = pricePlans ?? [];
						this.pricePlanNotFetched = false;
						await this.$store.dispatch('changeRequest/setPartnerPricePlan', this.partnerPricePlans);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.$refs.pricePlanComponent && (this.$refs.pricePlanComponent.loading = false);
						this.loadingTable = false;
					});
			}
			if (this.partner?.id && this.partner?.itaPartner) {
				RepositoryFactory.get('repoitaImsiRangesDetails')
					.getItaDetails(this.partner?.id, this.partner?.rbmRatingAccountNbr, true)
					.then((response) => {
						response.data[0].itaType =
							response.data[0].itaType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES
								? IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES
								: response.data[0].itaType;
						if (response.data[0]?.itaType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_FILE) {
							response.data[0].fileFormat = 'IMSI, Price Plan, Attribute1, Attribute2';
						}
						this.partnerImsiSettings = response.data[0] ?? {};
						this.$store.dispatch('pricing/setITAType', response.data[0]?.itaType);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		setCustomTabName(step) {
			switch (step) {
				case 0:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.SUSPEND_DORMANCY_FEE);
					break;
				case 1:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.TLO_PRICING);
					break;
				case 2:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.SLO_PRICING);
					break;
				case 4:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.ONE_TIME_CHARGES);
					break;
				case 5:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.IRG_PRICING);
					break;
				case 7:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.CONFIGURE_PLATFORM_FEE_CHARGES);
					break;
				default:
					this.$emit('setCustomTabName', null);
					break;
			}
		},
		handleNavigateToPricePlanWizard(entity) {
			this.$emit('navigateToPricePlanWizard', entity);
		},
		navigateToOTC() {
			this.$emit('navigateToOTC');
		},
		editOtc(id) {
			this.$emit('editOtc', id);
		},
		existingOTCS(entity) {
			this.$emit('existingOTCS', entity);
		},
		openSloPricingWizard(entity) {
			this.$emit('openSloPricingWizard', entity);
		},
		allSlosPricePlan(entity) {
			this.$emit('allSlosPricePlan', entity);
		},
		handleNavigateToIrgPricingWizard(data) {
			this.$emit('navigateToIrgPricingWizard', data);
		},
		handleRefreshDataTableData() {
			this.fetch();
		},
		handleChangeTab(tab) {
			if (tab !== 3) {
				if (this.$refs.roamingRatesForm) {
					this.$refs.roamingRatesForm.$refs.roamingRatesForm.handleUpdateSuspendFeeAndRoamingRates();
				}
			}
			if (tab !== 0) {
				if (this.$refs.suspendDormancyFee && !this.hasDormancyFee) {
					this.$refs.suspendDormancyFee.$refs.suspendDormancyFee?.handleUpdateSuspendDormancyFee();
				}
			}
			if (tab !== 2) {
				if (this.$refs.suspendFeeRoamingRatesForm && !this.hasDormancyFee) {
					this.$refs.suspendFeeRoamingRatesForm.$refs.suspendFeeRoamingRatesForm.handleUpdateSuspendFeeAndRoamingRates();
				}
			}
			if (tab === 1 || tab === 2) {
				this.$store.dispatch('changeRequest/setIsPricePlan', true);
			} else {
				this.$store.dispatch('changeRequest/setIsPricePlan', false);
			}
		},
		handlePostChangeRequest() {
			this.$store
				.dispatch('changeRequest/postChangeRequest', {
					id: this.changeRequest.id,
					entity: this.getChangeRequest,
				})
				.then(() => {
					this.$refs.suspendFeeRoamingRatesForm?.handleResetEntityDelta();
				});
		},

		navigateToServiceFee(entity) {
			this.$emit('navigateToServiceFee', entity);
		},
		navigateToPlatformFee(entity) {
			this.$emit('navigateToPlatformFee', entity);
		},
		editPlatformFee(id) {
			this.$emit('editPlatformFee', id);
		},
		editServiceFee(id) {
			this.$emit('editServiceFee', id);
		},

		async checkSuspendAndDormancyFees(suspendFee, dormancyFee) {
			const suspendPricePlan =
				this.getAllPricePlanPayloads.map((pricePlan) => pricePlan?.suspend)[0] ?? [];

			if (!this.isModifyPartner) {
				if (!isEmpty(suspendPricePlan)) {
					this.hasSuspendFee = true;
					this.hasSuspendDormancyFee = true;
				} else {
					this.hasSuspendFee = false;
					this.hasSuspendDormancyFee = false;
				}
				if (!isEmpty(dormancyFee)) {
					this.hasDormancyFee = true;
				} else {
					this.hasDormancyFee = false;
				}
			} else {
				const suspendRate = this.getChangeSetPayloadByAction(
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE
				);
				if (!isEmpty(suspendRate) || !isEmpty(suspendPricePlan)) {
					this.hasSuspendDormancyFee = true;
				} else {
					await this.checkSuspendFee();
				}
			}
		},
		async checkSuspendFee() {
			const { data: data } = await RepositoryFactory.get(
				'repoSuspendFee'
			).checkSuspendFeeConfiguration(
				this.partner.id,
				SUSPEND_DORMANCY_CONFIGURATION_TYPE.PLAN_LEVEL_SUSPEND
			);

			const { data: dataDormancy } = await RepositoryFactory.get(
				'repoSuspendFee'
			).checkSuspendFeeConfiguration(this.partner.id, SUSPEND_DORMANCY_CONFIGURATION_TYPE.DORMANCY);

			const { data: dataSuspend } = await RepositoryFactory.get(
				'repoSuspendFee'
			).checkSuspendFeeConfiguration(
				this.partner.id,
				SUSPEND_DORMANCY_CONFIGURATION_TYPE.PARTNER_SUSPEND
			);
			this.hasSuspendDormancyFee =
				data?.canBeConfigured && dataDormancy?.canBeConfigured && dataSuspend?.canBeConfigured
					? false
					: data?.canBeConfigured;
		},
		handleNavigateToTloPricing() {
			this.currentTab = 1;
		},

		async fetchValuesPriceTloBrand(checkModify = true) {
			let pricePlansApi = [];
			if (this.isModifyPartner && checkModify) {
				const { data: allPricePlans } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getTloPricePlan(this.getCurrentPartner?.id);

				pricePlansApi = allPricePlans?.filter(
					(pricePlan) => !this.upsertPricePlans?.flatMap((plan) => plan.id).includes(pricePlan.id)
				);
			}
			this.alreadyFetchTlos =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO)?.filter(
					(tlo) =>
						!pricePlansApi
							?.flatMap((price) => price?.tloOffers)
							?.flatMap((offer) => offer?.id)
							?.includes(tlo?.id)
				) ?? [];
			const allPricePlansDefault = await [
				...pricePlansApi,
				...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN),
			].map((el) => {
				let brands = [];
				let tloOffers = el.tloOffers ?? el.tloNames;
				if (tloOffers?.length) {
					tloOffers.forEach(async (offer) => {
						const payloadBrand = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find((item) => {
							return item?.offeringCharacteristic?.name === 'Brand' && item.parentId === offer.id;
						});
						if (payloadBrand) {
							brands.push({
								id: payloadBrand.defaultTextValue,
								name: payloadBrand.defaultTextValue,
							});
						} else {
							const selectedTlo = await this.alreadyFetchTlos?.find(
								(fetchTlo) => fetchTlo.id === offer.id
							);
							if (isEmpty(selectedTlo)) {
								this.loadingPriceValues = true;
								await RepositoryFactory.get('repoTopLevelOffering')
									.get(offer.id)
									.then(({ data: offering }) => {
										if (offering?.brand) {
											brands.push({ id: offering.brand, name: offering.brand });
										}
										this.loadingPriceValues = false;
										this.alreadyFetchTlos.push(offering);
									});
							} else {
								if (selectedTlo?.brand) {
									brands.push({ id: selectedTlo.brand, name: selectedTlo.brand });
								}
							}
						}
					});
				}
				return {
					id: el.id,
					pricePlans: { id: el.id, name: el.name },
					tlos: tloOffers,
					brands: brands,
				};
			});

			return allPricePlansDefault;
		},
	},
};
</script>

<style scoped></style>
