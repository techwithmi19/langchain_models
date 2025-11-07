<template>
	<div>
		<entity-banner
			v-if="showPPnameOverriddenAlert"
			:banner-text="$t('app.notification.DEFAULT_PENALTY_PRICE_PLAN_NAME_OVERIDDEN_ALERT')"
			:icon="globalIcons.label.alert"
			icon-color="#FFB02E"
			banner-color="#FFF4CC"
		/>
		<entity-form
			ref="pricePlanConfigurationForm"
			disable-actions
			details-fields-name="formPricePlanConfiguration"
			:input-entity="pricePlanConfiguration"
			:action-override="actionOverride"
			:highlight-form-field-entity="highlightFormFieldEntity"
			:dynamic-disabled-config="formDisableConfig"
			:dynamic-hide-and-nullify-config="dynamicHideAndNullifyConfig"
			:tab-restriction="TAB_RESTRICTION_PRICE_PLAN_CONFIGURATION"
			:default-values-locked="false"
			:default-values="computedFormDefaultValues"
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		>
			<template v-slot:formRowTitle="{ formRow }">
				<p class="price-plan-configuration__form tmo-typography-15px-medium">{{ formRow.title }}</p>
			</template>
			<template
				v-if="!isITAPartner"
				v-slot:custom.tloNames="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="simpleGetter('tloNames')"
					:items="pricePlanTloNames"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					multiple
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-if="!isITAPartner"
				v-slot:custom.pricePlanDefaultedToTLOs="{
					label,
					disabled,
					entity,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="simpleGetter('pricePlanDefaultedToTLOs')"
					:items="pricePlanDefaultedToTLOs(entity)"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					multiple
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-slot:custom.invoiceLineItems="{
					label,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
				}"
			>
				<v-autocomplete
					:value="invoiceLineItems"
					:items="invoiceLineItems"
					:label="label"
					disabled
					multiple
					small-chips
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
				/>
			</template>
			<template
				v-slot:custom.billingProductFamily="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					simpleGetter,
					setter,
					fieldBlur,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="simpleGetter('billingProductFamily')"
					:items="filteredBillingProductFamily"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>

			<template v-slot:custom.useBPFGLAccount="{ formField }">
				<span class="price-plan-configuration__entity tmo-typography-12px-regular mr-6">{{
					formField.text
				}}</span
				><span class="price-plan-configuration__entity tmo-typography-13px-medium">{{
					useBPFGLAccount ? 'Yes' : 'No'
				}}</span>
			</template>
		</entity-form>

		<entity-form
			ref="form"
			disable-controls
			details-fields-name="formMRCGLAllocation"
			:input-entity="glAllocation"
			:action-override="actionOverride"
			:tab-restriction="TAB_RESTRICTION_PRICE_PLAN_CONFIGURATION"
			:dynamic-disabled-config="formDisableConfigMrcData"
			@entity-updated-delta="handleEntityUpdatedDeltaMrc"
			@entity-updated="handleEntityUpdatedMrc"
		/>
		<entity-banner
			class="mb-2"
			v-if="isTotal"
			:banner-text="$t('validations.messages.mrcGlTotal')"
			:icon="globalIcons.label.information"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		<v-overlay
			absolute
			color="#FAFAFA"
			:z-index="1"
			:value="hasLoading || hasLoadingPrice"
			:dark="false"
			:opacity="0.25"
		>
			<div class="d-flex justify-center align-center">
				<v-progress-circular indeterminate color="primary" :size="50" />
			</div>
		</v-overlay>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { MVNO_DISH_PARTNER } from '@/utils/mixins/enums/tmo/change-request-constants';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import {
	PRICE_PLAN_TYPE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_CONFIGURATION_TYPE,
	PRICING_ACTIONS,
	TLO_OFFERING_NBIOT_TEMPLATE,
	MRC_PRICE_CATEGORIES,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import isEqual from 'lodash-es/isEqual';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { IMSI_PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import EntityBanner from '@/components/commons/EntityBanner';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'PricePlanConfigurationFormComponent',
	components: { EntityForm, EntityReferenceFieldAutocomplete, EntityBanner },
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
			partnerCategoriesFilter: [CATEGORY_NAMES.M2M, CATEGORY_NAMES.M2M_IOT],
			configurationOffering: null,
			payload: null,
			entity: null,
			invoiceLineItems: null,
			pricePlanConfiguration: null,
			highlightFormFieldEntity: null,
			partnerTloName: [],
			filteredBillingProductFamily: [],
			plans: [],
			useBPFGLAccount: false,
			TAB_RESTRICTION_PRICE_PLAN_CONFIGURATION: TAB_RESTRICTION_KEYS.PRICE_PLAN_CONFIGURATION,
			showPPnameOverriddenAlert: false,
			dynamicHideAndNullifyConfig: {
				configureDataOnly: () => this.isDishMVNOPartner,
				tloNames: () => !this.isITAPartner,
				pricePlanDefaultedToTLOs: () => !this.isITAPartner,
				pricePlanType: () => !this.isITAPartner,
				defaultPlan: () => this.isITAPartner,
				penaltyFee: () => this.isITAPartner,
			},
			changedStep: false,
			isPenaltyFeePP: null,
			glAllocation: {},
			entityMrc: null,
			isTotal: false,
			disableAllMrcFields: false,
			formDisableConfigMrcData: null,
			isModifyAccess: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadByActionAndId',
			'getCurrentPartner',
			'getAllPricePlanPayloads',
			'getPartnerPricePlan',
		]),
		...mapGetters('loadingState', ['hasLoading', 'hasLoadingPrice']),
		...mapGetters('pricing', [
			'getPricePlanId',
			'isModifyPricePlan',
			'getDataItems',
			'getTariff',
			'getITAType',
			'getFilePrefix',
		]),
		...mapGetters('offerings', ['getOfferings']),
		...mapGetters('config', ['getSystemInfo']),
		actionOverride() {
			return isEmpty(this.pricePlanConfiguration) ? 'create' : 'edit';
		},
		computedEntity() {
			return this.actionOverride === 'create' ? this.entity : this.payload;
		},
		computedFormDefaultValues() {
			return {
				defaultPlan: this.computedDefaultPlan,
				configureDataOnly: this.isDishMVNOPartner ? false : null,
			};
		},
		isDishMVNOPartner() {
			return MVNO_DISH_PARTNER.ID === this.getCurrentPartner?.id;
		},
		computedDefaultPlan() {
			return this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR;
		},
		pricePlanTloNames() {
			const upsertTLOs = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? [];
			if (this.getCurrentPartner) {
				if (this.isModifyPricePlan) {
					const pricePlanTlos = [...upsertTLOs, ...this.partnerTloName, ...this.getOfferings];
					const filteredUpsertTLOs = this.filterpricePlanTloNames(pricePlanTlos);
					const pricePlanTloNames = filteredUpsertTLOs.map((el) => ({
						id: el.id,
						name: el.name,
					}));
					return pricePlanTloNames;
				}
				const pricePlanTlos = [...upsertTLOs, ...this.getOfferings];
				const filteredUpsertTLOs = this.filterpricePlanTloNames(pricePlanTlos);
				const pricePlanTloNames = filteredUpsertTLOs.map((el) => ({
					id: el.id,
					name: el.name,
				}));
				return pricePlanTloNames;
			}
			const filteredUpsertTLOs = this.filterpricePlanTloNames(upsertTLOs);
			return filteredUpsertTLOs.map((el) => ({
				id: el.id,
				name: el.name,
			}));
		},
		computedPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			);
		},
		categoryCanChangePricePlan() {
			const payload = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PARTNER)[0];
			return (
				this.partnerCategoriesFilter.includes(payload?.partnerCategory?.name) ||
				this.partnerCategoriesFilter.includes(this.getCurrentPartner?.partnerCategory?.name)
			);
		},
		isNewPricePlan() {
			return isEmpty(this.computedPricePlanById) && !this.isModifyPricePlan;
		},
		formDisableConfig() {
			return {
				pricePlanType: () => {
					return !(
						this.isModifyPricePlan ||
						this.computedPricePlanById?.pricePlanType ||
						!this.categoryCanChangePricePlan
					);
				},
				penaltyFee: () => {
					return (
						this.getITAType !== IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR &&
						isEmpty(this.isPenaltyFeePP) &&
						this.isNewPricePlan &&
						!this.getAllPricePlanPayloads?.find((pricePlan) => pricePlan?.penaltyFee) &&
						!this.entity?.defaultPlan &&
						!this.changedStep
					);
				},
				defaultPlan: () => {
					const defaultPricePlan = this.getAllPricePlanPayloads?.find(
						(pricePlan) => pricePlan?.defaultPlan
					);

					return (
						this.getITAType !== IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR &&
						!this.getCurrentPartner &&
						!this.isModifyPricePlan &&
						!(
							defaultPricePlan &&
							this.getPricePlanId &&
							defaultPricePlan.id !== this.getPricePlanId.toString()
						) &&
						!this.entity?.penaltyFee &&
						!this.changedStep
					);
				},
				configureDataOnly: () => {
					return !this.isModifyPricePlan;
				},
				name: () => {
					return (
						(this.isNewPricePlan && !this.showPPnameOverriddenAlert) ||
						!(this.isModifyPricePlan && this.getITAType)
					);
				},
			};
		},
		formDisableConfigMrc() {
			return {
				data: (entity) =>
					this.computedPricePlanById?.isAccessFeeCategory || this.isModifyAccess
						? false
						: entity?.mrc
						? !this.disableMrcFields(entity, false)
						: false,
				voice: (entity) =>
					this.computedPricePlanById?.isAccessFeeCategory || this.isModifyAccess
						? false
						: entity?.mrc
						? !this.disableMrcFields(entity, false)
						: false,
				sms: (entity) =>
					this.computedPricePlanById?.isAccessFeeCategory || this.isModifyAccess
						? false
						: entity?.mrc
						? !this.disableMrcFields(entity, false)
						: false,
				mrc: (entity) => !this.disableMrcFields(entity, true),
				glAccountException: () => !this.isModifyPricePlan,
				mrcGlAccount: () => !this.isModifyPricePlan,
				mrcGlAccountDescription: () => !this.isModifyPricePlan,
				mrcOverageGlAccount: () => !this.isModifyPricePlan,
				mrcOverageGlAccountDescription: () => !this.isModifyPricePlan,
			};
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner.itaPartner || this.getCurrentPartner?.itaPartner || false;
		},
		mrcValues() {
			return this.getDataItems(PRICE_PLAN_TYPE.MRC);
		},
	},
	watch: {
		mrcValues: {
			handler(mrcs) {
				if (this.isModifyPricePlan) {
					this.isModifyAccess = false;
					const rates = Object.values(mrcs);
					const mrcAccessFee = rates
						?.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW)
						.find((el) => el.pricePlanCategory?.name === MRC_PRICE_CATEGORIES.ACCESS_FEE);
					if (mrcAccessFee) {
						this.$nextTick().then(() => {
							this.isModifyAccess = true;
						});
					}
				}
			},
			deep: true,
		},
		step: {
			handler(nextStep, prevStep) {
				if (prevStep === 1 && nextStep === 2) {
					if (!isEmpty(this.computedEntity) || !isEmpty(this.entityMrc)) {
						if (this.isNewPricePlan) {
							this.addNewItemToChangeSet(this.getPricePlanId, this.computedEntity);
							return;
						}
						this.editPricePlanBasedOnTablePricePlan();
						return;
					}
					if (this.isITAPartner && this.computedDefaultPlan && this.isNewPricePlan) {
						let newItem = {
							defaultPlan: this.computedDefaultPlan,
						};
						this.addNewItemToChangeSet(this.getPricePlanId, newItem);
					}
					if (this.isITAPartner) {
						this.changedStep = true;
					}
				}
			},
		},
		partnerPricePlan: {
			handler(pricePlan) {
				if (isEmpty(pricePlan)) {
					return;
				}
				this.initChangeRequestPriceConfiguration();
			},
			deep: true,
		},
	},
	created() {
		this.fetchBillingProductFamily();
		if (this.getCurrentPartner?.id) {
			this.fetchPrices();
		}
		if (this.isNewPricePlan) {
			this.pricePlanConfiguration = cloneDeep({});
			return;
		}
		this.initChangeRequestPriceConfiguration();
	},
	mounted() {
		if (this.$refs?.pricePlanConfigurationForm) {
			this.isPenaltyFeePP = [...this.getPartnerPricePlan, ...this.getAllPricePlanPayloads]?.filter(
				(pricePlan) => pricePlan?.penaltyFee === true || pricePlan?.penaltyFee === 'T'
			);
			const isDefaultPlanPP = [
				...this.getPartnerPricePlan,
				...this.getAllPricePlanPayloads,
			]?.filter((pricePlan) => pricePlan?.defaultPlan === true || pricePlan?.defaultPlan === 'T');
			if (
				this.isPenaltyFeePP &&
				isDefaultPlanPP &&
				(this.pricePlanConfiguration?.penaltyFee || this.pricePlanConfiguration?.defaultPlan)
			)
				this.$refs.pricePlanConfigurationForm.editFieldConfiguration(
					'name',
					'alwaysDisabled',
					true,
					false
				);
		}
	},
	methods: {
		initChangeRequestPriceConfiguration() {
			if (this.partnerPricePlan) {
				this.initPriceConfigurationEntities(this.partnerPricePlan);
				this.fetchPrices();
				return;
			}
			this.initPriceConfigurationEntities(this.computedPricePlanById);
		},
		filterpricePlanTloNames(priceplans) {
			const template = this.computedEntity?.pricePlanType
				? this.computedEntity?.pricePlanType
				: this.pricePlanConfiguration?.pricePlanType;

			if (template || this.actionOverride === 'create') {
				let filter = null;
				if (template === PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE) {
					filter = TLO_OFFERING_NBIOT_TEMPLATE.MONTHLY;
				}
				if (template === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE) {
					filter = TLO_OFFERING_NBIOT_TEMPLATE.ANNUAL;
				}
				if (filter) {
					return priceplans.filter((el) =>
						[el.templateId, el.initialProductOffering].includes(filter)
					);
				}
				return priceplans.filter(
					(el) =>
						![TLO_OFFERING_NBIOT_TEMPLATE.MONTHLY, TLO_OFFERING_NBIOT_TEMPLATE.ANNUAL].includes(
							el.templateId
						) &&
						![TLO_OFFERING_NBIOT_TEMPLATE.MONTHLY, TLO_OFFERING_NBIOT_TEMPLATE.ANNUAL].includes(
							el.initialProductOffering
						)
				);
			} else {
				return priceplans;
			}
		},
		initPriceConfigurationEntities(pricePlan) {
			this.pricePlanConfiguration = this.convertPricePlan(pricePlan);
			this.glAllocation = this.convertMrcGlAllocation(pricePlan);
			this.invoiceLineItems = this.convertTLONamesToInvoiceLineItems(this.pricePlanConfiguration);
			this.updateUseBPFGLAccount(pricePlan);

			this.formDisableConfigMrcData = cloneDeep(this.formDisableConfigMrc);
		},
		convertPricePlan(pricePlan) {
			if (isEmpty(pricePlan)) {
				return cloneDeep({});
			}

			if (this.isModifyPricePlan) {
				return this.mergePartnerPricePlanAndCRPricePlan(pricePlan, this.computedPricePlanById);
			}

			return cloneDeep(pricePlan);
		},
		associateNbiotPricePLanType(pricePlanType) {
			if (pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE_NAME) {
				return PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE;
			}
			if (pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE_NAME) {
				return PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE;
			}
			return PRICE_PLAN_CONFIGURATION_TYPE.STANDARD;
		},
		mergePartnerPricePlanAndCRPricePlan(pricePlan, crPricePlan) {
			let partnerPricePlan;
			const upsertTLOs = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? [];

			this.partnerTloName = pricePlan.tloNames ?? [];
			partnerPricePlan = cloneDeep({
				name: pricePlan.name,
				configureDataOnly: pricePlan.configureDataOnly,
				tloNames:
					pricePlan.tloNames?.map((el) => {
						const newTloName = upsertTLOs?.find((tlo) => tlo.id === el.id);
						if (!isEmpty(newTloName)) {
							return { id: newTloName.id, name: newTloName.name };
						}
						return el;
					}) ?? [],
				pricePlanType: this.associateNbiotPricePLanType(pricePlan.pricePlanType),
				pricePlanDefaultedToTLOs:
					pricePlan.pricePlanDefaultedToTLOs?.map((el) => {
						const newTloName = upsertTLOs?.find((tlo) => tlo.id === el.id);
						if (!isEmpty(newTloName)) {
							return { id: newTloName.id, name: newTloName.name };
						}
						return el;
					}) ?? [],
				billingProductFamily: pricePlan.billingProductFamily,
				defaultPlan: pricePlan.defaultPlan ?? null,
				penaltyFee: pricePlan.penaltyFee ?? null,
			});

			this.highlightFormFieldEntity = partnerPricePlan;

			return { ...partnerPricePlan, ...cloneDeep(crPricePlan) };
		},
		convertTLONamesToInvoiceLineItems(pricePlan) {
			if (this.getITAType && pricePlan.name) {
				return [pricePlan.name];
			} else {
				return (
					pricePlan.tloNames
						?.filter((el) => el.name && pricePlan.name)
						.map((el) => {
							if (el.name === pricePlan.name) {
								return el.name;
							}

							return `${el.name} - ${pricePlan.name}`;
						}) ?? []
				);
			}
		},
		editPricePlanBasedOnTablePricePlan() {
			if (isEmpty(this.computedPricePlanById)) {
				if (
					!isEmpty(this.partnerPricePlan) &&
					this.checkPayloadsAreEqual(this.computedEntity, this.partnerPricePlan)
				) {
					return;
				}

				this.addNewItemToChangeSet(this.getPricePlanId, cloneDeep({ ...this.computedEntity }));
				return;
			}

			this.updateChangeRequestChangeSet(
				cloneDeep({ ...this.computedPricePlanById, ...this.computedEntity })
			);
		},
		checkPayloadsAreEqual(payload, existingData) {
			if (payload) {
				for (const [key, value] of Object.entries(payload)) {
					if (
						!isEqual(existingData[key], value) &&
						(!isEmpty(value) || !isEmpty(existingData[key]))
					) {
						return false;
					}
				}
			}
			return true;
		},
		async updateChangeRequestChangeSet(crPayload) {
			if (
				crPayload?.name !== this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN)?.name
			) {
				let payload = cloneDeep(crPayload);
				if (this.getTariff?.tariffId) {
					payload = { ...payload, id: this.getTariff?.tariffId };
				}
				await this.updateQrPricePlanList(payload);
				await this.updateRevenuePricePlanList(payload);
				await this.updateSloPricePlan(payload);
			}
			crPayload = this.mrcGlAllocationPayload(crPayload);

			if (this.getFilePrefix && crPayload?.defaultPlan) crPayload.filePrefix = this.getFilePrefix;
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
					payload: {
						...crPayload,
						...this.computedEntity,
						...this.getTariff,
					},
				})
				.then(() => this.resetEntity());
		},
		async addNewItemToChangeSet(id, crPayload) {
			if (
				this.getTariff?.tariffId &&
				this.pricePlanConfiguration?.name &&
				this.pricePlanConfiguration?.name !== crPayload?.name
			) {
				await this.updateQrPricePlanList({ id: this.getTariff?.tariffId, ...crPayload });
				await this.updateSloPricePlan({ id: this.getTariff?.tariffId, ...crPayload });
			}
			crPayload = this.mrcGlAllocationPayload(crPayload);
			if (this.isITAPartner) {
				crPayload['itaType'] =
					this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES
						? IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES
						: this.getITAType;
				if (this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_FILE && crPayload?.defaultPlan) {
					crPayload['filePrefix'] = this.getFilePrefix;
					crPayload['fileFormat'] = 'IMSI, Price Plan, Attribute1, Attribute2';
				}
				if (this.partnerPricePlan) {
					crPayload['penaltyFee'] = this.partnerPricePlan?.penaltyFee;
				}
			}
			await this.updateRevenuePricePlanList({ id, ...crPayload });
			this.$store
				.dispatch('changeRequest/addToChangeSet', {
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
					payload: {
						id,
						...crPayload,
						...this.getTariff,
						impact: true,
					},
				})
				.then(() => this.resetEntity());
		},
		pricePlanDefaultedToTLOs(entity) {
			let tloList = [];
			let payloadPlans = [];
			const pricePlanList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);

			pricePlanList
				.filter((x) => x.pricePlanDefaultedToTLOs && x.id !== this.pricePlanConfiguration?.id)
				.map(({ pricePlanDefaultedToTLOs }) => {
					tloList = [...tloList, ...pricePlanDefaultedToTLOs.map((x) => x.id)];
				});

			payloadPlans = pricePlanList.map((x) => x.id);

			this.plans
				.filter((x) => !payloadPlans.includes(x.id))
				.map(({ pricePlanDefaultedTlos }) => {
					tloList = [...tloList, ...pricePlanDefaultedTlos.map((x) => x.id)];
				});

			return (
				entity.tloNames
					?.filter((x) => !tloList.includes(x.id))
					.map((el) => ({ id: el.id, name: el.name })) || []
			);
		},
		resetEntity() {
			this.$refs.pricePlanConfigurationForm.handleResetEntityDelta();
			this.payload = null;
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			this.checkRestrictedFields(entityDelta);
			let priceNameDisable = false;
			if (formFieldValue === 'defaultPlan') {
				const penaltyFeePP = [...this.getPartnerPricePlan, ...this.getAllPricePlanPayloads]?.find(
					(pricePlan) => pricePlan?.penaltyFee || pricePlan?.penaltyFee === 'T'
				);
				if (penaltyFeePP) {
					this.$refs.pricePlanConfigurationForm.simpleSetter('name', penaltyFeePP.name);
					this.entity.name = penaltyFeePP.name;
					this.showPPnameOverriddenAlert = this.entity?.defaultPlan;
					priceNameDisable = this.entity.defaultPlan;
				}
			}
			if (formFieldValue === 'penaltyFee') {
				const defaultPlanPP = [...this.getPartnerPricePlan, ...this.getAllPricePlanPayloads]?.find(
					(pricePlan) => pricePlan?.defaultPlan || pricePlan?.defaultPlan === 'T'
				);
				if (defaultPlanPP) {
					this.$refs.pricePlanConfigurationForm.simpleSetter('name', defaultPlanPP.name);
					this.entity.name = defaultPlanPP.name;
					this.showPPnameOverriddenAlert = this.entity?.penaltyFee;
					priceNameDisable = this.entity.penaltyFee;
				}
			}
			if (formFieldValue === 'billingProductFamily' && this.getITAType) {
				const pricePlanChanges = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN
				);
				pricePlanChanges.forEach((pricePlan) => {
					if (pricePlan.id !== this.computedPricePlanById?.id) {
						this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
							payload: {
								...pricePlan,
								billingProductFamily: this.entity.billingProductFamily,
							},
						});
					}
				});
				if (
					this.actionOverride === 'edit' &&
					this.computedPricePlanById?.tariffId !== null &&
					this.entity?.billingProductFamily === null
				) {
					entityDelta = cloneDeep({ ...entityDelta, billingProductFamily: { id: '-1', name: '' } });
				}
			}

			if (formFieldValue === 'tloNames') {
				const pricePlanTloNamesIDs = this.entity.tloNames?.map((x) => x.id);
				this.entity.pricePlanDefaultedToTLOs = this.entity.pricePlanDefaultedToTLOs?.filter((x) =>
					pricePlanTloNamesIDs.includes(x.id)
				);
				entityDelta.pricePlanDefaultedToTLOs = this.entity.pricePlanDefaultedToTLOs?.filter((x) =>
					pricePlanTloNamesIDs.includes(x.id)
				);
			}
			if (entityDelta?.[formFieldValue] !== this.pricePlanConfiguration?.[formFieldValue]) {
				this.payload = cloneDeep({ ...entityDelta, invoiceLineItems: this.invoiceLineItems });

				if (this.payload?.pricePlanDefaultedToTLOs && this.payload?.tloNames) {
					this.payload['pricePlanDefaultedToTLOs'] = this.payload[
						'pricePlanDefaultedToTLOs'
					].filter((el) => this.payload?.tloNames.map((tlo) => tlo.id).includes(el.id));
				}
			}
			this.$refs.pricePlanConfigurationForm.editFieldConfiguration(
				'name',
				'alwaysDisabled',
				priceNameDisable,
				false
			);
			if (formFieldValue === 'billingProductFamily') {
				this.updateMrcGlAllocation();
			}
			this.$refs.form.handleEntityChange();
		},
		handleEntityUpdated(entity) {
			this.checkRestrictedFields(entity);
			this.entity = cloneDeep(entity);
			if ((entity?.tloNames || this.getITAType) && entity?.name) {
				this.invoiceLineItems = this.convertTLONamesToInvoiceLineItems(entity);
				this.entity['invoiceLineItems'] = this.invoiceLineItems;
			} else {
				this.invoiceLineItems = [];
			}
			this.updateUseBPFGLAccount(entity);
		},
		async fetchBillingProductFamily() {
			const currentPartner =
				this.getCurrentPartner ?? this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);

			if (!currentPartner?.partnerCategory?.name) {
				EventBus.$emit('global-error', this.$t('app.error.MISSING_PARTNER_CATEGORY'));
				return;
			}

			const billingApiResponse = await RepositoryFactory.get(
				'repoChangeRequestBillingProductFamily'
			).getFilteredBillingProductFamily(currentPartner.partnerCategory.name);
			this.filteredBillingProductFamily = billingApiResponse?.data ?? [];
		},

		async fetchPrices() {
			const partnerPlans = await RepositoryFactory.get('repoPricePlanList').getTloPricePlan(
				this.getCurrentPartner.id
			);
			if (!this.isModifyPricePlan) {
				this.plans = partnerPlans?.data.filter((x) => x.pricePlanDefaultedTlos) ?? [];
			} else {
				this.plans =
					partnerPlans?.data.filter(
						(x) => x.pricePlanDefaultedTlos && x.id !== this.partnerPricePlan?.id
					) ?? [];
			}
		},

		updateUseBPFGLAccount(pricePlan) {
			if (
				this.isModifyPricePlan &&
				pricePlan.hasOwnProperty('useBpfGlAccount') &&
				!this.pricePlanConfiguration.hasOwnProperty('useBPFGLAccount')
			) {
				this.useBPFGLAccount = pricePlan.useBpfGlAccount;
			} else if (pricePlan?.billingProductFamily && pricePlan.billingProductFamily?.id !== '-1') {
				this.useBPFGLAccount = pricePlan.billingProductFamily?.useBPFGLAccount;
			}

			if (
				this.isModifyPricePlan &&
				pricePlan.billingProductFamily &&
				pricePlan.useBpfGlAccount === false
			) {
				pricePlan.billingProductFamily.id = pricePlan.billingProductFamily.name;
			}
		},
		updateMrcGlAllocation() {
			let mrc = '0.0';
			let data = '0.0';
			let mrcDisabled = false;
			if (this.entity?.billingProductFamily?.useBPFGLAccount) {
				mrc = '100.0';
				mrcDisabled = true;
			}
			if (!this.entity?.billingProductFamily) {
				mrc = '0.0';
				data = '';
			}
			this.isTotal = !this.entity?.billingProductFamily
				? true
				: !this.entity?.billingProductFamily?.useBPFGLAccount;

			this.$refs.form.simpleSetter('mrc', mrc);
			this.$refs.form.simpleSetter('data', data);
			this.$refs.form.simpleSetter('voice', data);
			this.$refs.form.simpleSetter('sms', data);
			this.$refs.form.simpleSetter('total', mrc);

			this.$refs.form.editFieldConfiguration('mrc', 'alwaysDisabled', mrcDisabled, false);
		},
		disableMrcFields(entity, isMrcField) {
			const useBPFGLAccount = this.payload?.hasOwnProperty('billingProductFamily')
				? this.payload?.billingProductFamily?.useBPFGLAccount
				: this.pricePlanConfiguration?.billingProductFamily?.useBPFGLAccount;
			if (!isMrcField || useBPFGLAccount) {
				return entity?.mrc === '100.0' || this.disableAllMrcFields;
			}
			return this.disableAllMrcFields;
		},
		convertMrcGlAllocation(pricePlan) {
			let glAllocation = cloneDeep({});
			if (isEmpty(pricePlan)) {
				return glAllocation;
			}

			if (this.isModifyPricePlan) {
				glAllocation = pricePlan.mrcGLAllocation
					? pricePlan.mrcGLAllocation
					: {
							mrc: pricePlan.requireAllocation ? '0.0' : '100.0',
							data: pricePlan.data,
							voice: pricePlan.voice,
							sms: pricePlan.sms,
					  };
				if (pricePlan?.glAccountException && pricePlan?.mrcGlAccount) {
					this.glAllocation.glAccountException = true;
					glAllocation.glAccountException = true;
					glAllocation.mrcGlAccount = pricePlan.mrcGlAccount;
					glAllocation.mrcGlAccountDescription = pricePlan.mrcGlAccountDescription;
					glAllocation.mrcOverageGlAccount = pricePlan.mrcOverageGlAccount;
					glAllocation.mrcOverageGlAccountDescription = pricePlan.mrcOverageGlAccountDescription;
				} else {
					this.glAllocation.glAccountException = false;
					glAllocation.glAccountException = false;
				}
			} else {
				glAllocation = pricePlan?.mrcGLAllocation;
			}
			glAllocation = { ...glAllocation, ...this.glAllocation };
			glAllocation.mrc = glAllocation.mrc
				? glAllocation.mrc
				: glAllocation.requireAllocation
				? '0.0'
				: '100.0';
			glAllocation.total = this.getTotal(glAllocation);
			return glAllocation;
		},
		mrcGlAllocationPayload(payload) {
			if (!this.isModifyPricePlan || payload.billingProductFamily) {
				payload.useBPFGLAccount = payload.billingProductFamily?.useBPFGLAccount ? 'Yes' : 'No';
			}
			if (isEmpty(this.entityMrc) && isEmpty(this.glAllocation)) {
				payload.mrcGLAllocation = {
					requireAllocation: false,
					mrc: '100.0',
					data: '0.0',
					sms: '0.0',
					voice: '0.0',
					glAccountException: false,
				};
			}
			if (!isEmpty(this.entityMrc)) {
				if (!this.isModifyPricePlan || !isEqual(this.entityMrc, this.glAllocation)) {
					const isMrc = this.entityMrc.mrc === '100.0';
					payload.mrcGLAllocation = {
						action: this.getAction(),
						requireAllocation: !isMrc,
						mrc: this.entityMrc.mrc,
						data: isMrc ? '0.0' : this.generateMrcAllocationData(this.entityMrc.data),
						sms: isMrc ? '0.0' : this.generateMrcAllocationData(this.entityMrc.sms),
						voice: isMrc ? '0.0' : this.generateMrcAllocationData(this.entityMrc.voice),
						glAccountException: this.entityMrc?.glAccountException ?? false,
					};
				}
				if (!this.isModifyPricePlan) {
					payload.mrcGLAllocation = {
						...payload.mrcGLAllocation,
						...{ glAccountException: this.entityMrc.glAccountException },
					};
					if (payload?.mrcGLAllocation?.glAccountException) {
						const glAccountException = {
							mrcGlAccount: this.entityMrc.mrcGlAccount,
							mrcGlAccountDescription: this.entityMrc.mrcGlAccountDescription,
							mrcOverageGlAccount: this.entityMrc.mrcOverageGlAccount,
							mrcOverageGlAccountDescription: this.entityMrc.mrcOverageGlAccountDescription,
						};
						payload.mrcGLAllocation = { ...payload.mrcGLAllocation, ...glAccountException };
					}
				}
			}
			return payload;
		},
		getTotal(glAllocation) {
			let total;
			if (glAllocation?.mrc !== '0.0') {
				total = glAllocation.mrc;
			} else {
				total = (
					parseFloat(glAllocation?.data ? glAllocation.data : 0) +
					parseFloat(glAllocation?.voice ? glAllocation.voice : 0) +
					parseFloat(glAllocation?.sms ? glAllocation.sms : 0)
				).toFixed(1);
			}
			this.isTotal = total != '100.0';
			return total;
		},
		getAction() {
			return this.partnerPricePlan?.requireAllocation
				? PRICING_ACTIONS.MODIFY
				: PRICING_ACTIONS.ADD;
		},
		handleEntityUpdatedMrc(entity) {
			this.entityMrc = cloneDeep(entity);
			this.formDisableConfigMrcData = cloneDeep(this.formDisableConfigMrc);
		},
		handleEntityUpdatedDeltaMrc({ formFieldValue }) {
			if (formFieldValue) {
				if (formFieldValue === 'mrc') {
					let data = this.entityMrc?.mrc === '100.0' ? '0.0' : '';
					this.$refs.form.simpleSetter('data', data);
					this.$refs.form.simpleSetter('voice', data);
					this.$refs.form.simpleSetter('sms', data);
					if (this.isModifyPricePlan && isEmpty(this.payload)) {
						const mrcGLAllocation = this.entityMrc;
						if (formFieldValue === 'mrc' && this.entityMrc?.mrc === '100.0') {
							this.entityMrc.data = data;
							this.entityMrc.voice = data;
							this.entityMrc.sms = data;
						}
						this.payload = cloneDeep({ ...this.payload, mrcGLAllocation });
					}
				}
				if (
					this.entityMrc[formFieldValue] &&
					(formFieldValue === 'data' || formFieldValue === 'voice' || formFieldValue === 'sms')
				) {
					if (this.isModifyPricePlan && isEmpty(this.payload)) {
						const mrcGLAllocation = this.entityMrc;
						this.payload = cloneDeep({ ...this.payload, mrcGLAllocation });
					}
					this.$refs.form.simpleSetter(
						formFieldValue,
						parseFloat(this.entityMrc[formFieldValue]).toFixed(1)
					);
				}
				this.$refs.form.simpleSetter('total', this.getTotal(this.entityMrc));
			}
		},
		generateMrcAllocationData(data) {
			const fixedData = parseFloat(data).toFixed(1);
			return isNaN(fixedData) ? undefined : fixedData;
		},
		async updateSloPricePlan(crPayload) {
			const existingSLO = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN)
			);
			if (!isEmpty(existingSLO)) {
				existingSLO.map(async (slo) => {
					let flag = false;
					if (!isEmpty(slo?.tloPricePlansAssociation)) {
						slo.tloPricePlansAssociation.map((tlo) => {
							if (tlo.id === crPayload.id) {
								tlo.name = crPayload.name;
								flag = true;
							}
						});
					}
					if (flag) {
						const payload = {
							...slo,
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
							payload,
						});
					}
				});
			}

			const partnerSLO = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE)
			);
			if (!isEmpty(partnerSLO)) {
				partnerSLO.map(async (slo) => {
					let flag = false;
					if (!isEmpty(slo?.tloPricePlansAssociation)) {
						slo.tloPricePlansAssociation.map((tlo) => {
							if (tlo.id.includes(crPayload.id)) {
								tlo.name = crPayload.name;
								flag = true;
							}
						});
					}
					if (flag) {
						const payload = {
							...slo,
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
							payload,
						});
					}
				});
			}
		},
		async updateQrPricePlanList(crPayload) {
			const existingMpg = cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_MPG));
			if (!isEmpty(existingMpg)) {
				const qrList = existingMpg?.qrList?.[0]?.entities ?? [];
				qrList?.map((item) =>
					item.plansNames?.map((plan) => {
						if (plan?.id == crPayload?.id) {
							plan.name = crPayload.name;
						}
					})
				);
				const payload = {
					...existingMpg,
					qrList: [{ entities: qrList }],
				};
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_MPG,
					payload,
				});
			}
		},
		async updateRevenuePricePlanList(crPayload) {
			const existingBrpsList = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BRPS)
			);
			if (existingBrpsList.length) {
				existingBrpsList.map(async (existingBrps) => {
					const qrList = existingBrps?.qrList?.[0]?.entities ?? [];
					qrList?.map((item) =>
						item.plansNames?.map((plan) => {
							if (crPayload?.id?.toString().includes(plan?.id)) {
								plan.name = crPayload.name;
							}
						})
					);
					const payload = {
						...existingBrps,
						qrList: [{ ...existingBrps?.qrList?.[0], entities: qrList }],
					};
					await this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BRPS,
						payload,
					});
				});
			}
		},
		checkRestrictedFields(entity) {
			this.$store.dispatch('pricing/setPoolGroupRestricted', false);
			this.$emit('disabledNext', false);
			const isBlockPoolGroupEnable = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'PCW_Block_Pool_Group_CRs.ON'
			)?.value;
			if (isBlockPoolGroupEnable && this.partnerPricePlan?.hasCombinationExist) {
				if (entity?.hasOwnProperty('name') && entity.name !== this.partnerPricePlan?.name) {
					this.$store.dispatch('pricing/setPoolGroupRestricted', true);
					this.$emit('disabledNext', true);
				}
				if (
					entity?.hasOwnProperty('tloNames') &&
					(entity?.tloNames?.length !== this.partnerPricePlan?.tloNames?.length ||
						!this.partnerPricePlan?.tloNames?.every((item) =>
							entity?.tloNames?.flatMap((item) => item?.id)?.includes(item?.id)
						))
				) {
					this.$store.dispatch('pricing/setPoolGroupRestricted', true);
					this.$emit('disabledNext', true);
				}
			}
		},
	},
};
</script>

<style scoped lang="scss">
.price-plan-configuration {
	&__entity {
		&-text {
			color: #626d82;
		}
	}
}
</style>
