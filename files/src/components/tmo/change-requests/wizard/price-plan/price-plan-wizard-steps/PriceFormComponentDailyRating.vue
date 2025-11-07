<template>
	<div class="prices-form-component">
		<v-tabs v-model="currentTab" class="elevation-0" color="primary">
			<v-tabs-slider color="primary" />

			<v-tab @click="setCustomTabName(TAB_RESTRICTION_DATA)" :disabled="isDisabledNextButton">{{
				$t('app.tab.tmo.DATA')
			}}</v-tab>
			<v-tab @click="setCustomTabName(TAB_RESTRICTION_VOICE)" :disabled="isDisabledNextButton">{{
				$t('app.tab.tmo.VOICE')
			}}</v-tab>
			<v-tab @click="setCustomTabName(TAB_RESTRICTION_SMS)" :disabled="isDisabledNextButton">{{
				$t('app.tab.tmo.SMS')
			}}</v-tab>
			<v-tab
				v-if="isMVNOCategory && !isITAPartner"
				:disabled="isDisabledNextButton"
				@click="setCustomTabName(TAB_RESTRICTION_MMS)"
				>{{ $t('app.tab.tmo.MMS') }}</v-tab
			>
			<v-tab
				v-if="!isITAPartner"
				:disabled="isIntlRoamFile || isDisabledNextButton"
				@click="setCustomTabName(TAB_RESTRICTION_INTL_VOICE)"
				>{{ $t('app.tab.tmo.INTL_VOICE') }}</v-tab
			>
			<v-tab
				v-if="!isITAPartner"
				:disabled="isIntlRoamFile || isDisabledNextButton"
				@click="setCustomTabName(TAB_RESTRICTION_INTL_SMS)"
				>{{ $t('app.tab.tmo.INTL_SMS') }}</v-tab
			>
			<v-tab
				v-if="!isITAPartner"
				:disabled="isIntlRoamFile || isDisabledNextButton"
				@click="setCustomTabName(TAB_RESTRICTION_INTL_DATA)"
				>{{ $t('app.tab.tmo.INTL_DATA') }}</v-tab
			>
			<v-tab
				v-if="!isITAPartner"
				@click="setCustomTabName(TAB_RESTRICTION_DA_VOICE)"
				:disabled="isDisabledNextButton"
				>{{ $t('app.tab.tmo.DA_VOICE') }}</v-tab
			>
			<v-tab
				v-if="!isITAPartner"
				@click="setCustomTabName(TAB_RESTRICTION_ILD_VOICE)"
				:disabled="isDisabledNextButton"
				>{{ $t('app.tab.tmo.ILD_VOICE') }}</v-tab
			>

			<v-tabs-items v-model="currentTab">
				<v-tab-item>
					<data-price-form-component
						ref="data"
						:partner-price-plan="partnerPricePlan"
						:is-mid-cycle-rerates="isMidCycleRerates"
						@disabledNext="disabledNext($event)"
					/>
				</v-tab-item>
				<v-tab-item :eager="isMVNODish">
					<voice-price-form-component
						ref="voice"
						:partner-price-plan="partnerPricePlan"
						:is-mid-cycle-rerates="isMidCycleRerates"
						@disabledNext="disabledNext($event)"
					/>
				</v-tab-item>
				<v-tab-item>
					<sms-price-form-component
						ref="sms"
						:partner-price-plan="partnerPricePlan"
						:is-mid-cycle-rerates="isMidCycleRerates"
						@disabledNext="disabledNext($event)"
					/>
				</v-tab-item>
				<v-tab-item v-if="isMVNOCategory && !isITAPartner">
					<mms-price-form-component ref="mms" />
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner" :eager="isModifyPricePlan">
					<intl-roaming-price-form-component
						ref="intlVoice"
						intlEventType="VOICE"
						:tab-restriction="TAB_RESTRICTION_INTL_VOICE"
						:is-mid-cycle-rerates="isMidCycleRerates"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner" :eager="isModifyPricePlan">
					<intl-roaming-price-form-component
						ref="intlSms"
						intlEventType="SMS"
						:tab-restriction="TAB_RESTRICTION_INTL_SMS"
						:is-mid-cycle-rerates="isMidCycleRerates"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner" :eager="isModifyPricePlan">
					<intl-roaming-price-form-component
						ref="intlData"
						intlEventType="DATA"
						:tab-restriction="TAB_RESTRICTION_INTL_DATA"
						:is-mid-cycle-rerates="isMidCycleRerates"
					/>
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<da-voice-price-form-component ref="daVoice" :is-mid-cycle-rerates="isMidCycleRerates" />
				</v-tab-item>
				<v-tab-item v-if="!isITAPartner">
					<ild-voice-price-form-component
						ref="ildVoice"
						:is-mid-cycle-rerates="isMidCycleRerates"
					/>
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
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { MVNO_DISH_PARTNER } from '@/utils/mixins/enums/tmo/change-request-constants';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'PriceFormComponentDailyRating',
	components: {
		IntlRoamingPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/international-roaming/IntlRoamingPriceFormComponent'
			),
		MmsPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/mms/MmsPriceFormComponent'
			),
		SmsPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/sms/SmsPriceFormComponent'
			),
		VoicePriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/voice/VoicePriceFormComponent'
			),
		DataPriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/data/DataPriceFormComponent'
			),
		DaVoicePriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/da-voice/DaVoicePriceFormComponent'
			),
		IldVoicePriceFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/ildvoice/IldVoicePriceFormComponent'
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
			TAB_RESTRICTION_DATA: TAB_RESTRICTION_KEYS.DATA,
			TAB_RESTRICTION_VOICE: TAB_RESTRICTION_KEYS.VOICE,
			TAB_RESTRICTION_SMS: TAB_RESTRICTION_KEYS.SMS,
			TAB_RESTRICTION_MMS: TAB_RESTRICTION_KEYS.MMS,
			TAB_RESTRICTION_DA_VOICE: TAB_RESTRICTION_KEYS.DA_VOICE,
			TAB_RESTRICTION_ILD_VOICE: TAB_RESTRICTION_KEYS.ILD_VOICE,
			TAB_RESTRICTION_INTL_DATA: TAB_RESTRICTION_KEYS.INTL_DATA,
			TAB_RESTRICTION_INTL_VOICE: TAB_RESTRICTION_KEYS.INTL_VOICE,
			TAB_RESTRICTION_INTL_SMS: TAB_RESTRICTION_KEYS.INTL_SMS,
			isMidCycleRerates: false,
			irgList: [],
			isDisabledNextButton: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
			'getChangeRequest',
			'getPartnerBilling',
			'getChangeSetPayloadsByAction',
		]),
		...mapGetters('pricing', [
			'getPricePlanId',
			'isModifyPricePlan',
			'getPricePlanItems',
			'getDataItems',
			'getTariff',
			'getILDTarrifId',
		]),
		...mapGetters('config', ['getSystemInfo']),
		computedPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			);
		},
		isMVNODish() {
			return this.getCurrentPartner?.id === MVNO_DISH_PARTNER.ID;
		},
		computedModifiedIldVoicePricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE
			);
		},
		computedDeletedIldVoicePricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_ILD_VOICE_RATE
			);
		},
		computedModifiedDataPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE
				) ?? {}
			);
		},
		computedDeletedDataPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_DATA_RATE
				) ?? {}
			);
		},
		computedDeletedDaPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_DA_RATE
				) ?? {}
			);
		},
		computedModifiedVoicePricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_VOICE_RATE
				) ?? {}
			);
		},
		computedDeletedVoicePricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_VOICE_RATE
				) ?? {}
			);
		},
		computedModifiedSmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SMS_RATE
				) ?? {}
			);
		},
		computedDeletedSmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_SMS_RATE
				) ?? {}
			);
		},
		computedModifiedMmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE
				) ?? {}
			);
		},
		computedDeletedMmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_MMS_RATE
				) ?? {}
			);
		},
		computedModifiedDAVoicePricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE
				) ?? {}
			);
		},
		computedModifiedInternationVoicePricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_VOICE_RATE
				) ?? {}
			);
		},
		computedModifiedInternationSmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_SMS_RATE
				) ?? {}
			);
		},
		computedModifiedInternationDataPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_DATA_RATE
				) ?? {}
			);
		},
		computedDeletedInternationVoicePricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_VOICE_RATE
				) ?? {}
			);
		},
		computedDeletedInternationSmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_SMS_RATE
				) ?? {}
			);
		},
		computedDeletedInternationDataPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_DATA_RATE
				) ?? {}
			);
		},

		isMVNOCategory() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			const categoryName =
				this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

			return categoryName === CATEGORY_NAMES.MVNO || categoryName === CATEGORY_NAMES.MVNO_IOT;
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		isIntlRoamFile() {
			const upsertIntlRoamFile = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
			);
			return !!upsertIntlRoamFile.attachmentFileId;
		},
	},
	watch: {
		computedPricePlanById: {
			handler(nextStep) {
				this.configurationOffering = nextStep;
			},
		},
	},
	async mounted() {
		if (
			['G', 'D'].includes(this.getPartnerBilling?.dailyAggregationFlag) &&
			this.getSystemInfo?.midCycleReratesEnabled === 'true'
		) {
			this.isMidCycleRerates = true;
		}
		if (this.getCurrentPartner?.id) {
			const { data: irgs } = await RepositoryFactory.get('repoIrgPricing').getIrgRates(
				this.getCurrentPartner?.id
			);
			this.irgList = irgs;
		}
		this.setCustomTabName(TAB_RESTRICTION_KEYS.DATA);
	},
	methods: {
		setCustomTabName(tabName) {
			this.$emit('setCustomTabName', tabName);
		},
		updateChangeRequest(updateChangeSet = true) {
			const pricingPayload = this.preparePricingPayload();
			if (!isEmpty(pricingPayload)) {
				this.handlePricePlan(pricingPayload);
			}

			if (this.isModifyPricePlan) {
				this.updateRatePlanTabData();
			}

			const isEnabledConfigureDefault = this.getChangeRequest?.changeSet
				?.filter((item) => item.action === WIZARD_ACTIONS.UPSERT_PRICE_PLAN)
				?.some(
					(item) =>
						item?.payload?.irpVoice?.configureIrgDefault ||
						item?.payload?.irpData?.configureIrgDefault ||
						item?.payload?.irpSms?.configureIrgDefault
				);

			const pricePlanList =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN)?.filter(
					(price) =>
						price?.irpData?.configureIrgDefault ||
						price?.irpVoice?.configureIrgDefault ||
						price?.irpSms?.configureIrgDefault
				) ?? [];

			pricePlanList?.map(async (plan) => {
				const pricePlan = cloneDeep(plan);
				if (pricePlan.hasOwnProperty('irpData') && !pricePlan?.irpData?.configureIrgDefault) {
					pricePlan.irpData.configureIrgDefault = true;
				}
				if (!pricePlan.hasOwnProperty('irpData')) {
					pricePlan['irpData'] = { configureIrgDefault: true };
				}
				if (pricePlan.hasOwnProperty('irpVoice') && !pricePlan?.irpVoice?.configureIrgDefault) {
					pricePlan.irpVoice.configureIrgDefault = true;
				}
				if (!pricePlan.hasOwnProperty('irpVoice')) {
					pricePlan['irpVoice'] = { configureIrgDefault: true };
				}
				if (pricePlan.hasOwnProperty('irpSms') && !pricePlan?.irpSms?.configureIrgDefault) {
					pricePlan.irpSms.configureIrgDefault = true;
				}
				if (!pricePlan.hasOwnProperty('irpSms')) {
					pricePlan['irpSms'] = { configureIrgDefault: true };
				}
				if (pricePlan.hasOwnProperty('irpData') && Object.keys(this.irgList)?.length) {
					pricePlan.irpData.isAssociateIrg = pricePlan.irpData?.configureIrgDefault;
				}
				if (pricePlan.hasOwnProperty('irpVoice') && Object.keys(this.irgList)?.length) {
					pricePlan.irpVoice.isAssociateIrg = pricePlan.irpVoice?.configureIrgDefault;
				}
				if (pricePlan.hasOwnProperty('irpSms') && Object.keys(this.irgList)?.length) {
					pricePlan.irpSms.isAssociateIrg = pricePlan.irpSms?.configureIrgDefault;
				}
				await this.updateChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN, pricePlan);
			});

			if (!pricePlanList.length) {
				const associateIrgList =
					this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN)?.filter(
						(price) =>
							(!price.irpData?.configureIrgDefault && price?.irpData?.isAssociateIrg) ||
							(!price.irpVoice?.configureIrgDefault && price?.irpVoice?.isAssociateIrg) ||
							(!price.irpSms?.configureIrgDefault && price?.irpSms?.isAssociateIrg)
					) ?? [];

				associateIrgList?.map(async (plan) => {
					const pricePlan = cloneDeep(plan);
					if (pricePlan.hasOwnProperty('irpData') && Object.keys(this.irgList)?.length) {
						pricePlan.irpData.isAssociateIrg =
							!pricePlan.irpData?.configureIrgDefault && !this.isModifyPricePlan
								? null
								: pricePlan.irpData?.configureIrgDefault;
					}
					if (pricePlan.hasOwnProperty('irpVoice') && Object.keys(this.irgList)?.length) {
						pricePlan.irpVoice.isAssociateIrg =
							!pricePlan.irpVoice?.configureIrgDefault && !this.isModifyPricePlan
								? null
								: pricePlan.irpVoice?.configureIrgDefault;
					}
					if (pricePlan.hasOwnProperty('irpSms') && Object.keys(this.irgList)?.length) {
						pricePlan.irpSms.isAssociateIrg =
							!pricePlan.irpSms?.configureIrgDefault && !this.isModifyPricePlan
								? null
								: pricePlan.irpSms?.configureIrgDefault;
					}
					await this.updateChangeSet(WIZARD_ACTIONS.UPSERT_PRICE_PLAN, pricePlan);
				});
			}

			if (!isEnabledConfigureDefault) {
				const allChangeSetId = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES
				)?.flatMap((changeSet) => changeSet.id);
				allChangeSetId?.forEach(async (rate) => {
					await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES,
						id: rate,
					});
				});
			}

			if (this.getChangeRequest.changeSet.length && updateChangeSet) {
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});
			}
		},
		preparePricingPayload() {
			const dataPayload = this.$refs?.data?.createPricePayload() ?? {};
			const voicePayload = this.$refs?.voice?.createPricePayload() ?? {};
			const smsPayload = this.$refs?.sms?.createPricePayload() ?? {};
			const mmsPayload = this.$refs?.mms?.createPricePayload() ?? {};
			const daVoicePayload = this.$refs?.daVoice?.createPricePayload() ?? {};

			return cloneDeep({
				...dataPayload,
				...voicePayload,
				...smsPayload,
				...mmsPayload,
				...daVoicePayload,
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
		updateRatePlanTabData() {
			const modifiedDataPayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.DATA);
			const modifiedVoicePayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.VOICE);
			const modifiedDaVoicePayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.DA_VOICE);
			const modifiedSmsPayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.SMS);
			const modifiedMmsPayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.MMS);
			const modifiedildVoicePayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.ILD_VOICE);
			const modifiedIrpVoicePayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.INTL_VOICE);
			const modifiedIrpSMSPayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.INTL_SMS);
			const modifiedIrpDATAPayload = this.getModifiedDataPayload(PRICE_PLAN_TYPE.INTL_DATA);

			!isEmpty(modifiedDataPayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedDataPayload.modifiedPayload,
					PRICE_PLAN_TYPE.DATA,
					this.computedModifiedDataPricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE
				);
			!isEmpty(modifiedDataPayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedDataPayload.deletedPayload,
					PRICE_PLAN_TYPE.DATA,
					this.computedDeletedDataPricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_DATA_RATE
				);

			!isEmpty(modifiedVoicePayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedVoicePayload.modifiedPayload,
					PRICE_PLAN_TYPE.VOICE,
					this.computedModifiedVoicePricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_VOICE_RATE
				);
			!isEmpty(modifiedVoicePayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedVoicePayload.deletedPayload,
					PRICE_PLAN_TYPE.VOICE,
					this.computedDeletedVoicePricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_VOICE_RATE
				);

			!isEmpty(modifiedSmsPayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedSmsPayload.modifiedPayload,
					PRICE_PLAN_TYPE.SMS,
					this.computedModifiedSmsPricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SMS_RATE
				);
			!isEmpty(modifiedSmsPayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedSmsPayload.deletedPayload,
					PRICE_PLAN_TYPE.SMS,
					this.computedDeletedSmsPricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_SMS_RATE
				);

			!isEmpty(modifiedMmsPayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedMmsPayload.modifiedPayload,
					PRICE_PLAN_TYPE.MMS,
					this.computedModifiedMmsPricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE
				);
			!isEmpty(modifiedMmsPayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedMmsPayload.deletedPayload,
					PRICE_PLAN_TYPE.MMS,
					this.computedDeletedMmsPricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_MMS_RATE
				);
			!isEmpty(modifiedildVoicePayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedildVoicePayload.modifiedPayload,
					PRICE_PLAN_TYPE.ILD_VOICE,
					this.computedModifiedIldVoicePricePlanById,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE
				);
			!isEmpty(modifiedildVoicePayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedildVoicePayload.deletedPayload,
					PRICE_PLAN_TYPE.ILD_VOICE,
					this.computedDeletedIldVoicePricePlanById,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_ILD_VOICE_RATE
				);
			!isEmpty(modifiedIrpVoicePayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedIrpVoicePayload.modifiedPayload,
					PRICE_PLAN_TYPE.INTL_VOICE,
					this.computedModifiedInternationVoicePricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_VOICE_RATE
				);
			!isEmpty(modifiedIrpVoicePayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedIrpVoicePayload.deletedPayload,
					PRICE_PLAN_TYPE.INTL_VOICE,
					this.computedDeletedInternationVoicePricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_VOICE_RATE
				);
			!isEmpty(modifiedIrpSMSPayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedIrpSMSPayload.modifiedPayload,
					PRICE_PLAN_TYPE.INTL_SMS,
					this.computedModifiedInternationSmsPricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_SMS_RATE
				);
			!isEmpty(modifiedIrpSMSPayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedIrpSMSPayload.deletedPayload,
					PRICE_PLAN_TYPE.INTL_SMS,
					this.computedDeletedInternationSmsPricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_SMS_RATE
				);
			!isEmpty(modifiedIrpDATAPayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedIrpDATAPayload.modifiedPayload,
					PRICE_PLAN_TYPE.INTL_DATA,
					this.computedModifiedInternationDataPricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_DATA_RATE
				);
			!isEmpty(modifiedIrpDATAPayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedIrpDATAPayload.deletedPayload,
					PRICE_PLAN_TYPE.INTL_DATA,
					this.computedDeletedInternationDataPricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_DATA_RATE
				);
			!isEmpty(modifiedDaVoicePayload.modifiedPayload) &&
				this.updateModifiedRatePlan(
					modifiedDaVoicePayload.modifiedPayload,
					PRICE_PLAN_TYPE.DA_VOICE,
					this.computedModifiedDAVoicePricePlanRate,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE
				);
			!isEmpty(modifiedDaVoicePayload.deletedPayload) &&
				this.deleteRatePlan(
					modifiedDaVoicePayload.deletedPayload,
					PRICE_PLAN_TYPE.DA_VOICE,
					this.computedDeletedDaPricePlanRate,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_DA_RATE
				);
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
			let payload = {
				id: this.getPricePlanId,
				...this.getTariff,
				[priceType]: [...data, ...preparedPayload],
			};

			if ([PRICE_PLAN_TYPE.DATA, PRICE_PLAN_TYPE.VOICE, PRICE_PLAN_TYPE.SMS].includes(priceType)) {
				const isNewRecord = payload?.[priceType]?.some((item) => item?.recordType === 'new');
				if (isNewRecord) {
					payload.impact = true;
				} else {
					if (this.getChangeRequest?.approvedByRef?.length) {
						let actionName = `UPSERT_PRICE_PLAN_${priceType}_RATE`.toLocaleUpperCase();
						payload.impact = this.getChangeSetPayloadByAction(actionName)?.impact ?? false;
					} else {
						payload.impact = false;
					}
					const savedRecords = Object.values(this.getDataItems(priceType));
					const idList = payload?.[priceType]?.flatMap((item) => item?.id);
					const existingRecord = savedRecords?.filter((item) => !idList?.includes(item?.id));
					const allRecords = [...existingRecord, ...payload?.[priceType]];
					const sortedRecords = allRecords?.sort(function (b, a) {
						return new Date(b?.validFrom) - new Date(a?.validFrom);
					});
					payload?.[priceType]?.map((record) => {
						const currentIndex = sortedRecords.findIndex((item) => item?.id === record?.id);
						if (
							!payload?.impact &&
							JSON.stringify(
								[
									...new Set(
										allRecords[currentIndex - 1]?.pricing?.flatMap(
											(x) =>
												`${x?.pricingType} ${x?.pricingName ?? 'Customized'} ${
													x?.isNonPooled ?? false
												}`
										)
									),
								].sort()
							) !==
								JSON.stringify(
									[
										...new Set(
											allRecords[currentIndex]?.pricing?.flatMap(
												(x) =>
													`${x?.pricingType} ${x?.pricingName ?? 'Customized'} ${
														x?.isNonPooled ?? false
													}`
											)
										),
									].sort()
								)
						) {
							payload.impact = true;
						}
					});
				}
			}

			if (priceType === PRICE_PLAN_TYPE.ILD_VOICE) {
				payload.tariffId = this.getILDTarrifId;
			}

			if (PRICE_PLAN_TYPE.INTL_VOICE === priceType) {
				let oldValue = this?.$refs?.intlVoice?.$refs?.intl?.irgEnabled ?? null;
				const newValue =
					payload?.irpVoice?.sort((a, b) => compareStrings(b?.validFrom, a?.validFrom))?.[0]
						?.configureIrgDefault ?? false;
				if (oldValue === null && Object.keys(this.irgList)?.length) {
					oldValue = !newValue;
				}
				if (oldValue !== null && oldValue !== newValue) {
					payload = { ...payload, isAssociateIrg: newValue };
				} else {
					payload.isAssociateIrg = null;
				}
			}

			if (PRICE_PLAN_TYPE.INTL_DATA === priceType) {
				let oldValue = this?.$refs?.intlData?.$refs?.intl?.irgEnabled ?? null;
				const newValue =
					payload?.irpData?.sort((a, b) => compareStrings(b?.validFrom, a?.validFrom))?.[0]
						?.configureIrgDefault ?? false;
				if (oldValue === null && Object.keys(this.irgList)?.length) {
					oldValue = !newValue;
				}
				if (oldValue !== null && oldValue !== newValue) {
					payload = { ...payload, isAssociateIrg: newValue };
				} else {
					payload.isAssociateIrg = null;
				}
			}

			if (PRICE_PLAN_TYPE.INTL_SMS === priceType) {
				let oldValue = this?.$refs?.intlSms?.$refs?.intl?.irgEnabled ?? null;
				const newValue =
					payload?.irpSms?.sort((a, b) => compareStrings(b?.validFrom, a?.validFrom))?.[0]
						?.configureIrgDefault ?? false;
				if (oldValue === null && Object.keys(this.irgList)?.length) {
					oldValue = !newValue;
				}
				if (oldValue !== null && oldValue !== newValue) {
					payload = { ...payload, isAssociateIrg: newValue };
				} else {
					payload.isAssociateIrg = null;
				}
			}

			if (computedModifiedData.id) {
				await this.updateChangeSet(action, payload);
				return;
			}

			await this.addToChangeSet(action, payload);
		},
		async deleteRatePlan(preparedPayload, priceType, computedModifiedData, action) {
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

			if ([PRICE_PLAN_TYPE.DATA, PRICE_PLAN_TYPE.VOICE, PRICE_PLAN_TYPE.SMS].includes(priceType)) {
				payload.impact = true;
			}

			if (priceType === PRICE_PLAN_TYPE.ILD_VOICE) {
				payload.tariffId = this.getILDTarrifId;
			}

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
							validTo: rate.validTo,
							dateFlag: rate.dateFlag,
							midCycleRerateFlag: rate?.midCycleRerateFlag ?? false,
							recordType: rate?.recordType,
						};
					}

					return omit(rate, ['chipId']);
				});

			const deletedPayload = rates
				.filter(
					(rate) =>
						rate.status === PRICE_PLAN_STATUSES.DELETED ||
						rate.status === PRICE_PLAN_STATUSES.PENDING_DELETE
				)
				.map((rate) => ({
					...rate,
					id: rate.id,
					pricingCategory: rate.pricingCategory,
					pricing: rate?.pricing?.map((el) => ({ ...el, deleted: true })),
					status: rate.status,
					validFrom: rate.validFrom,
					validTo: rate.validTo,
					deleted: true,
					midCycleRerateFlag: rate?.midCycleRerateFlag ?? false,
					rateId: rate.id,
				}));
			return { modifiedPayload, deletedPayload };
		},
		handlePricePlan(preparedPayload) {
			if (isEmpty(this.computedPricePlanById.id)) {
				const payload = {
					id: this.getPricePlanId,
					...this.getTariff,
					...preparedPayload,
					impact: true,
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
		async handleModifiedPricePlan(preparedPayload, type) {
			const payload = {
				id: this.getPricePlanId,
				...this.getTariff,
				[type]: [...preparedPayload],
			};

			let action;
			let isPricePlanExistInChangeSet;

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
			this.$refs?.data?.resetEntityDelta();
			this.$refs?.voice?.resetEntityDelta();
			this.$refs?.sms?.resetEntityDelta();
			this.$refs?.mms?.resetEntityDelta();
			this.$refs?.daVoice?.resetEntityDelta();
		},
		disabledNext(value) {
			this.isDisabledNextButton = value;
			this.$emit('disabledNext', value);
		},
	},
};
</script>

<style scoped></style>
