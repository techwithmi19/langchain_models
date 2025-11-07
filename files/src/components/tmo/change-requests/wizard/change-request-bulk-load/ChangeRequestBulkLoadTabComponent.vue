<template>
	<div class="offering-tab-form">
		<v-tabs v-model="currentTab" class="elevation-0" color="primary">
			<v-tabs-slider color="primary" />

			<v-tab v-if="!isITAPartner && !showLegacyRoaming">{{
				$t('app.tab.tmo.BULK_INTERNATIONAL_COUNTRY_LOAD')
			}}</v-tab>
			<v-tab v-if="!isITAPartner && showIrg">{{ $t('app.tab.tmo.BULK_IRG_LOAD') }}</v-tab>

			<v-tabs-items v-model="currentTab">
				<v-tab-item v-if="!isITAPartner && !showLegacyRoaming">
					<entity-banner
						v-if="showTabErrorCountryLoad(TAB_RESTRICTION_COUNTRY)"
						class="mb-2"
						banner-width="100%"
						:icon="globalIcons.result.alert"
						:icon-color="'#FF5260'"
						:banner-color="'#FFEAE9'"
						:banner-text="$t('app.error.TAB_RESTRICTION')"
					/>
					<bulk-international-country-load-component
						v-if="!loadingPriceValues"
						ref="bulkInternationalCountryLoadComponent"
						:priceDefaultValues="defaultPriceValues"
						:ratingTariffList="ratingTariffList"
					/>
					<tmo-loader v-else :loading="loadingPriceValues" bigger></tmo-loader>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner && showIrg">
					<entity-banner
						v-if="showTabErrorCountryLoad(TAB_RESTRICTION_IRG)"
						class="mb-2"
						banner-width="100%"
						:icon="globalIcons.result.alert"
						:icon-color="'#FF5260'"
						:banner-color="'#FFEAE9'"
						:banner-text="$t('app.error.TAB_RESTRICTION')"
					/>
					<bulk-irg-load-component ref="bulkIrgLoadComponent" :irgDataList="irgList" />
				</v-tab-item>
			</v-tabs-items>
		</v-tabs>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { isEmpty } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestBulkLoadTabComponent',
	components: {
		TmoLoader,
		EntityBanner,
		BulkInternationalCountryLoadComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/BulkInternationalCountryLoadComponent'
			),
		BulkIrgLoadComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/BulkIrgLoadComponent'
			),
	},
	props: {
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			unchangedOffering: null,
			currentTab: null,
			alreadyFetchTlos: [],
			TAB_RESTRICTION_COUNTRY: TAB_RESTRICTION_KEYS.BULK_INTERNATIONAL_COUNTRY_LOAD,
			TAB_RESTRICTION_IRG: TAB_RESTRICTION_KEYS.BULK_IRG_LOAD,
			loadingPriceValues: false,
			defaultPriceValues: [],
			firstFetch: true,
			irgList: [],
			ratingTariffList: [],
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getCurrentPartner',
			'getChangeRequestLoading',
			'getCurrentStep',
			'getActionsByName',
		]),
		...mapGetters('wizardState', ['getOfferingsErrors']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('offerings', ['getOfferings']),
		...mapGetters('permission', ['getPartnerRestrictionList']),
		errorArray() {
			const errors = Array.from(this.getOfferingsErrors);
			this.$emit('validateEntityForm', !errors.length);
			return errors;
		},
		stepLoading() {
			return this.getCurrentStep === 4 && this.getChangeRequestLoading;
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		showLegacyRoaming() {
			return this.getSystemInfo?.roamingRatesDisplayLegacyView === 'true';
		},
		showIrg() {
			return this.getSystemInfo?.irgEnabled === 'true';
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
	},

	watch: {
		step: {
			handler(nextStep, prevStep) {
				if (this.isITAPartner) {
					return;
				}
				if (prevStep === 4 && nextStep === 5) {
					this.getSloList();
				}
				if (prevStep === 5) {
					if (this.$refs?.bulkInternationalCountryLoadComponent) {
						this.$refs?.bulkInternationalCountryLoadComponent?.handleUpdateBulkInternational();
					}
					if (this.$refs?.bulkIrgLoadComponent) {
						this.$refs?.bulkIrgLoadComponent?.handleUpdateBulkIrg();
					}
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
		currentTab: {
			async handler(nextStep) {
				if (nextStep === 1) {
					this.getSloList();
				}
				if (this.firstFetch && !this.defaultPriceValues.length && nextStep === 0) {
					this.firstFetch = false;
					this.defaultPriceValues = await this.fetchValuesPriceTloBrand();
				}
			},
		},
	},
	mounted() {
		this.currentTab = 0;
		this.unchangedOffering = this.getChangeRequest?.changeSet;
	},
	methods: {
		handleOpenOfferingWizard(id, tloCopyId, defaultOffering) {
			this.$emit('openOfferingWizard', id, tloCopyId, defaultOffering);
		},
		handleOpenSloOfferingWizard(id) {
			this.$emit('openSloOfferingWizard', id);
		},
		showTabErrorCountryLoad(tabname) {
			return this.getPartnerRestrictionList?.tabs?.find((x) => x.name === tabname)?.disable;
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
					ratingTariffId: el?.ratingAccountTariffID,
				};
			});
			const tariffIds =
				allPricePlansDefault
					?.filter((item) => item?.ratingTariffId)
					?.flatMap((item) => item?.ratingTariffId) ?? [];
			if (tariffIds?.length) await this.getRatingTariffList(tariffIds);
			return allPricePlansDefault;
		},
		async getRatingTariffList(ratingTariffIds) {
			const { data: ratingTariffList } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getRatingTariffIdList(this.getCurrentPartner.id, ratingTariffIds);
			this.ratingTariffList = ratingTariffList;
		},
		getSloList() {
			const upsertSloList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) ?? [];
			const irgList =
				upsertSloList
					?.filter((x) => /^(irg[0-9]{1,2})$/.test(x.offeringId?.toLocaleLowerCase()))
					?.map((item) => {
						return item?.offeringId?.toLocaleUpperCase();
					}) ?? [];
			const uniqueIrgList = Array.from(new Set(irgList)) ?? [];
			this.irgList = uniqueIrgList?.map((item) => {
				return { id: item };
			});
		},
	},
};
</script>

<style scoped></style>
