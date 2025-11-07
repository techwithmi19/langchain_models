<template>
	<div class="change-request-tlo-configuration-component">
		<entity-banner
			v-if="!computedPartnerCategory"
			class="mb-2"
			:banner-text="$t('app.error.TEMPLATE_TLO_PARTNER_CATEGORY')"
			:icon="globalIcons.result.alert"
			icon-color="#FF5260"
			banner-color="#FFEAE9"
			banner-width="100%"
		>
		</entity-banner>
		<entity-form
			ref="changeRequestTLOConfig"
			details-fields-name="formChangeRequestTloConfiguration"
			:action-override="actionOverride"
			:input-entity="offering"
			:dynamic-hide-config="formHideConfig"
			:tab-restriction="TAB_RESTRICTION_TLO_CONFIGURATION"
			:dynamic-disabled-config="formDisableConfig"
			:dynamic-hide-and-nullify-config="dynamicHideAndNullifyConfig"
			:reference-query-filters="computedTloTemplateReferenceQueryFilter"
			disable-actions
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		>
			<template
				v-slot:custom.restrictedUpgradedTo="{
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
					:value="simpleGetter('restrictedUpgradedTo')"
					:items="tloNames"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					:clearable="false"
					multiple
					hide-refresh
					return-object
					hide-selected
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-slot:custom.simBankOfferId="{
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
					:value="simpleGetter('simBankOfferId')"
					:items="simBankOfferIdValues"
					:label="label"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					:disabled="disabled"
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
		</entity-form>
		<tmo-entity-simple-dialog
			:title="$t('app.label.tmo.DEFAULT_OFFERING')"
			:message="computedTloMessage"
			:button-name="$t('app.dynamic.buttonNames.Confirm')"
			:show-dialog="showConfirmationDialog"
			button-type="error"
			@onOk="showConfirmationDialog = false"
			@onCancel="handleCancel"
		/>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityBanner from '@/components/commons/EntityBanner';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { WEARABLE_TEMPLATES, WEARABLE_SLOS } from '@/utils/mixins/enums/tmo/wearable';
import { mapGetters } from 'vuex';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ChangeRequestTloConfigurationComponent',
	components: { EntityForm, EntityReferenceFieldAutocomplete, TmoEntitySimpleDialog, EntityBanner },
	props: {
		changeRequestId: {
			type: String,
		},
		offering: {
			type: Object,
		},
		offeringId: {
			type: String,
		},
		defaultOfferingModify: {
			type: Object,
		},
		step: {
			type: Number,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			simBankOfferIdValues: [],
			entity: null,
			payload: null,
			dynamicHideAndNullifyConfig: {
				restrictedUpgradedTo: (entity) => entity.templateId !== '9162794527665253057',
				simBankTransactionFlag: (entity) =>
					this.partner && typeof entity?.simBankOfferId === 'object'
						? entity.simBankOfferId?.name
						: entity.simBankOfferId,
				moveToSimBankAfterDays: (entity) =>
					this.partner && typeof entity?.simBankOfferId === 'object'
						? entity.simBankOfferId?.name
						: entity.simBankOfferId,
			},
			TAB_RESTRICTION_TLO_CONFIGURATION: TAB_RESTRICTION_KEYS.TLO_CONFIGURATION,
			showConfirmationDialog: false,
			tloDefaultOffering: null,
			tloDefaultMessage: null,
			fetchedEntityList: [],
			existingSlos: [],
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getAllPricePlanPayloads',
			'getChangeSetByActionAndId',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getActionsByName',
			'getCurrentPartner',
		]),
		...mapGetters('offerings', ['getOfferings']),
		actionOverride() {
			let offeringHasValue = !isEmpty(this.offering);
			if (offeringHasValue && !this.offering?.simBankOfferId && this.$refs.changeRequestTLOConfig) {
				this.$refs.changeRequestTLOConfig.simpleSetter('simBankOfferId', { id: 0, name: 'N/A' });
			}
			return offeringHasValue ? 'edit' : 'create';
		},
		computedEntity() {
			return this.actionOverride === 'create' ? this.entity : this.payload;
		},
		computedTloMessage() {
			return this.$t('app.label.tmo.DEFAULT_TLO_MESSAGE', {
				oldTlo: this.tloDefaultOffering?.name ?? this.defaultOfferingModify?.name,
				newTlo: this.entity?.name,
			});
		},
		formHideConfig() {
			return {
				simBankOfferId: () =>
					!(this.actionOverride === 'create') && !isEmpty(this.offering.simBankOfferId),
				templateId: (entity) => !entity.involvements,
			};
		},
		formDisableConfig() {
			return {
				templateId: (entity) => {
					return this.computedPartnerCategory ? isEmpty(entity.templateId) : false;
				},
				simBankTransactionFlag: (entity) =>
					typeof entity?.simBankOfferId === 'object'
						? entity.simBankOfferId?.name !== 'N/A'
						: entity.simBankOfferId !== 'N/A',
				moveToSimBankAfterDays: (entity) =>
					typeof entity?.simBankOfferId === 'object'
						? entity.simBankOfferId?.name !== 'N/A'
						: entity.simBankOfferId !== 'N/A',
			};
		},
		computedPartnerCategory() {
			return !!(
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.partnerCategory ||
				this.getCurrentPartner?.partnerCategory
			);
		},
		computedTloTemplateReferenceQueryFilter() {
			const { partnerCategory: partnerCategoryFromChangeSet, connectedCar } =
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};

			const partnerCategoryId =
				partnerCategoryFromChangeSet?.id ?? this.getCurrentPartner?.partnerCategory?.id;

			if (connectedCar) {
				return {
					templateId: `connectedCar==${connectedCar}`,
				};
			} else if (partnerCategoryId) {
				return {
					templateId: `connectedCar==false;partnerCategoryId==${partnerCategoryId}`,
				};
			} else return null;
		},
		tloNames() {
			let upsertTLOs = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? []
			);
			let upsertSLOs = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) ?? []
			);
			let offerings = [...upsertTLOs];
			const isModifyMode = !isEmpty(this.getCurrentPartner?.id);
			const partnerOfferings = this.getOfferings ?? [];
			if (isModifyMode) {
				// Modified existing TLOs stored in changeSet without names,
				// need to combine data from changeSet with existing to get full TLO objects (with id and name)
				const combinedOffering = mergeBriefObjectsArrayToObjectsArray(upsertTLOs, partnerOfferings);
				offerings = [...combinedOffering];
			}
			let sloList = [...upsertSLOs];
			this.existingSlos.forEach((slo) => sloList.push(slo));
			if (
				(this.entity !== null &&
					WEARABLE_TEMPLATES.COMPANION_WEARABLE_TLO_TEMPLATE === this.entity.templateId) ||
				(this.offering !== null &&
					WEARABLE_TEMPLATES.COMPANION_WEARABLE_TLO_TEMPLATE === this.offering.templateId)
			) {
				offerings = offerings.filter((tlo) =>
					sloList.some(
						(slo) => WEARABLE_SLOS.NCWPR === slo.offeringId && slo.parentProductOfferingId == tlo.id
					)
				);
			} else if (
				(this.entity !== null &&
					WEARABLE_TEMPLATES.STANDALONE_WEARABLE_TLO_TEMPLATE === this.entity.templateId) ||
				(this.offering !== null &&
					WEARABLE_TEMPLATES.STANDALONE_WEARABLE_TLO_TEMPLATE === this.offering.templateId)
			) {
				offerings = offerings.filter((tlo) =>
					sloList.some(
						(slo) => WEARABLE_SLOS.NCWST === slo.offeringId && slo.parentProductOfferingId == tlo.id
					)
				);
			} else {
				offerings = offerings.filter(
					(tlo) =>
						!sloList.some(
							(slo) =>
								(WEARABLE_SLOS.NCWST === slo.offeringId ||
									WEARABLE_SLOS.NCWPR === slo.offeringId) &&
								slo.parentProductOfferingId === tlo.id
						)
				);
			}
			if (this.actionOverride === 'edit') {
				offerings = offerings.filter(
					(tlo) => tlo.id !== this.offering?.id || tlo.id !== this.offeringId
				);
				offerings.push({
					id: this.offering?.id || this.offeringId,
					name: 'Current TLO',
					notRemovable: true,
				});
			} else {
				offerings.push({ id: 'currentTlo', name: 'Current TLO', notRemovable: true });
			}
			return offerings.map((el) => ({
				id: el.id,
				name: el.name,
				notRemovable: el.notRemovable ?? false,
			}));
		},
	},
	watch: {
		step: {
			handler(nextStep) {
				if (this.$refs.changeRequestTLOConfig.entity?.templateId && nextStep === 3) {
					this.getTemplate();
				}
				if (nextStep === 2) {
					if (this.entity?.simBankOfferId?.name === 'N/A') {
						this.entity = omit(this.entity, ['simBankOfferId']);
					}
					if (this.entity?.simBankOfferId?.name && this.entity?.simBankOfferId?.name !== 'N/A') {
						this.entity.simBankOfferId = this.entity?.simBankOfferId?.name;
					}
					if (this.payload?.simBankOfferId?.name === 'N/A') {
						this.offering?.simBankOfferId
							? (this.payload.simBankOfferId = null)
							: (this.payload = omit(this.payload, ['simBankOfferId']));
					}
					if (this.payload?.simBankOfferId?.name && this.payload?.simBankOfferId?.name !== 'N/A') {
						this.payload.simBankOfferId = this.payload?.simBankOfferId?.name;
					}
					if (this.tloDefaultOffering && this.entity?.defaultOffering) {
						const payload = { ...this.tloDefaultOffering, defaultOffering: false };
						const action = {
							action: WIZARD_ACTIONS.UPSERT_TLO,
							payload: payload,
						};
						this.$store.dispatch('changeRequest/updateChangeSetAction', action);
					}
					if (
						this.defaultOfferingModify &&
						!isEmpty(this.getCurrentPartner?.id) &&
						this.entity?.defaultOffering &&
						isEmpty(this.tloDefaultOffering) &&
						this.offeringId != this.defaultOfferingModify?.id
					) {
						const action = {
							action: WIZARD_ACTIONS.UPSERT_TLO,
							payload: { id: this.defaultOfferingModify?.id, defaultOffering: false },
						};
						this.$store.dispatch('changeRequest/addToChangeSet', action);
					}
					if (this.offering?.involvements && this.partner) {
						RepositoryFactory.get('repoTopLevelOfferingTemplate')
							.listModifyCharacteristics(this.offeringId)
							.then(({ data: template }) => {
								this.$emit('setIdsCharacteristic', template);
							});
					}
					if (this.$refs.changeRequestTLOConfig.entity?.templateId) {
						this.getTemplate();
					}
					if (this.payload?.simBankTransactionFlag) {
						const automaticSimBankTransition = this.payload.simBankTransactionFlag;
						this.payload = omit(this.payload, ['simBankTransactionFlag']);
						this.payload = { ...this.payload, automaticSimBankTransition };
					}

					this.$refs.changeRequestTLOConfig.$refs.observer?.validate()?.then((_) => {
						this.$refs.changeRequestTLOConfig.$refs.observer?.validate()?.then((valid) => {
							this.$emit('validateEntityForm', valid);
							if (!isEmpty(this.computedEntity)) {
								if (this.offering?.id || this.offeringId) {
									if (
										this.computedEntity.restrictedUpgradedTo ||
										this.computedEntity?.name ||
										this.offering?.name
									) {
										const upgrdedTloIndex =
											this.entity.restrictedUpgradedTo &&
											this.entity.restrictedUpgradedTo.findIndex(
												(tloDetails) => tloDetails.id === this.offeringId
											);
										if (upgrdedTloIndex !== -1 && this.entity.restrictedUpgradedTo) {
											this.entity.restrictedUpgradedTo[upgrdedTloIndex].name =
												this.computedEntity?.name ?? this.offering?.name;
											this.payload.restrictedUpgradedTo = [...this.entity.restrictedUpgradedTo];
										}
									}
									const action = {
										action: WIZARD_ACTIONS.UPSERT_TLO,
										payload: { ...this.computedEntity, id: this.offering?.id || this.offeringId },
									};
									this.getAllPricePlanPayloads.map((pricing) => {
										let payload;
										if (pricing.tloNames) {
											if (pricing.tloNames.find((item) => item.id === action.payload.id)) {
												payload = {
													...pricing,
													tloNames: pricing.tloNames.map((item) => ({
														id: item.id,
														name:
															item.id === action.payload.id && action.payload?.name
																? action.payload.name
																: item.name,
													})),
												};
											}
										}

										if (pricing.pricePlanDefaultedToTLOs) {
											payload = {
												...pricing,
												...payload,
												pricePlanDefaultedToTLOs: pricing.pricePlanDefaultedToTLOs.map((item) => ({
													id: item.id,
													name:
														item.id === action.payload.id && action.payload?.name
															? action.payload.name
															: item.name,
												})),
											};
										}

										if (pricing.invoiceLineItems) {
											const items = payload?.tloNames ?? payload?.pricePlanDefaultedToTLOs;
											payload = {
												...pricing,
												...payload,
												invoiceLineItems:
													items
														?.filter((el) => el.name && payload.name)
														.map((el) => {
															if (el.name === payload.name) {
																return el.name;
															}

															return `${el.name} - ${payload.name}`;
														}) ?? [],
											};
										}
										if (!isEmpty(payload)) {
											this.$store.dispatch('changeRequest/updateChangeSetAction', {
												action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
												payload,
											});
										}
									});
									this.$;
									const tloPayloads = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO);
									tloPayloads
										?.filter((tlo) => tlo.id !== this.offeringId)
										?.map((item) => {
											const payload = cloneDeep(item);
											if (
												payload?.restrictedUpgradedTo?.some(
													(data) => data.id === this.offeringId && data.name !== this.entity?.name
												)
											) {
												payload?.restrictedUpgradedTo?.map((x) => {
													if (x.id === this.offeringId) {
														x.name = this.entity?.name;
													}
												});

												if (!isEmpty(payload)) {
													this.$store.dispatch('changeRequest/updateChangeSetAction', {
														action: WIZARD_ACTIONS.UPSERT_TLO,
														payload,
													});
												}
											}
										});
									if (
										!isEmpty(tloPayloads) &&
										tloPayloads.find((tlo) => tlo.id === action.payload.id)
									) {
										this.$store.dispatch('changeRequest/updateChangeSetAction', action);
									} else this.$store.dispatch('changeRequest/addToChangeSet', action);
									return;
								}
								if (this.offering?.id && this.offering.involvements) {
									const action = {
										action: WIZARD_ACTIONS.UPSERT_TLO,
										payload: { ...this.computedEntity, id: this.offering?.id || this.offeringId },
									};
									this.$store.dispatch('changeRequest/addToChangeSet', action);
									this.$emit('tloId', this.offering.id);
									return;
								}

								generateUniqueId().then((uniqueId) => {
									this.configureCurrentTloName(uniqueId);
									const action = {
										action: WIZARD_ACTIONS.UPSERT_TLO,
										payload: { ...this.computedEntity, id: uniqueId },
									};
									this.$store.dispatch('changeRequest/addToChangeSet', action);
									this.$emit('tloId', uniqueId);
								});
							}
						});
					});
				}
			},
		},
		offering: {
			handler({ status, name, description }) {
				if (status) {
					let statusValue = '(value=="7021759771013444981",value=="9140545748713273966")';
					if (status === '7021759771013444981') {
						statusValue = '(value=="7021759771013444981",value=="9140545748713273967")';
					} else if (status === '9140545748713273967') {
						statusValue = '(value=="9140545748713273967",value=="9140545748713273968")';
					} else if (status === '9140545748713273968') {
						statusValue = '(value=="9140545748713273968")';
					}
					this.$refs.changeRequestTLOConfig.editFieldConfiguration(
						'status',
						'filterExpression',
						statusValue,
						false
					);
				}
				let valid = status && name && description;
				this.$emit('nextStepValidationChange', valid);
			},
			deep: true,
		},
	},
	async created() {
		let partnerOfferings = this.getOfferings ?? [];
		let upsertTLOs = cloneDeep(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? []);
		if (!isEmpty(this.getCurrentPartner?.id)) {
			const combinedOffering = mergeBriefObjectsArrayToObjectsArray(upsertTLOs, partnerOfferings);
			partnerOfferings = [...combinedOffering];
		}
		partnerOfferings.forEach(async (tlo) => await this.fetchDefaultPredefinedSloList(tlo.id));
	},
	mounted() {
		this.getSimBankOfferIdValues();
		if (!isEmpty(this.offering)) {
			this.checkStatus();
			this.$refs.changeRequestTLOConfig.$refs.observer?.validate().then((valid) => {
				this.$emit('nextStepValidationChange', valid);
			});
		} else {
			this.$emit('nextStepValidationChange', false);
		}
	},
	methods: {
		//fetch all SLOs for existing TLOs
		async fetchDefaultPredefinedSloList(id) {
			await RepositoryFactory.get('repoDefaultPredefinedSloList')
				.getPredefinedSloList(id)
				.then(async ({ data: defaultRangeList }) => {
					this.fetchedEntityList = await defaultRangeList.map((el) => {
						let result = {
							parentProductOfferingId: el.parentProductOfferingId,
							nonEditableInWizard: el.nonEditableInWizard,
							slo: el.slo,
							name: el.name,
							offeringId: el.offeringId,
							description: el.description,
							mandatory: el.mandatory,
							defaultBehavior: el.defaultBehavior,
							childProductOfferingId: el.childProductOfferingId,
							billable: el.billable,
						};
						this.existingSlos.push(result);
						return result;
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		checkStatus() {
			if (!this.offering.status) {
				return;
			}

			let statusValue = '(value=="7021759771013444981",value=="9140545748713273966")';
			if (this.offering.status === '7021759771013444981') {
				statusValue = '(value=="7021759771013444981",value=="9140545748713273967")';
			} else if (this.offering.status === '9140545748713273967') {
				statusValue = '(value=="9140545748713273967",value=="9140545748713273968")';
			} else if (this.offering.status === '9140545748713273968') {
				statusValue = '(value=="9140545748713273968")';
			}
			this.$refs.changeRequestTLOConfig.editFieldConfiguration(
				'status',
				'filterExpression',
				statusValue,
				false
			);
		},
		handleCancel() {
			this.$refs.changeRequestTLOConfig.simpleSetter('defaultOffering', false);
			this.$refs.changeRequestTLOConfig.handleEntityChange();
			this.showConfirmationDialog = false;
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (formFieldValue === 'defaultOffering' && this.entity.defaultOffering) {
				this.tloDefaultOffering = this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO).find(
					({ defaultOffering }) => defaultOffering
				);
				if (
					this.tloDefaultOffering ||
					(this.defaultOfferingModify &&
						!isEmpty(this.getCurrentPartner?.id) &&
						this.offeringId != this.defaultOfferingModify?.id)
				) {
					this.showConfirmationDialog = true;
				}
			}
			if (formFieldValue === 'restrictedUpgradedTo' && this.entity?.restrictedUpgradedTo?.length) {
				let simBankIdx = -1;
				if (entityDelta?.restrictedUpgradedTo) {
					simBankIdx = entityDelta?.restrictedUpgradedTo?.findIndex(
						(upg) => upg.name.toLowerCase().search('sim bank') !== -1
					);
				} else if (this.entity?.restrictedUpgradedTo) {
					simBankIdx = this.entity?.restrictedUpgradedTo?.findIndex(
						(upg) => upg.name.toLowerCase().search('sim bank') !== -1
					);
				}
				if (simBankIdx !== -1) {
					this.entity.simBankOfferId = this.entity.restrictedUpgradedTo[simBankIdx];
				} else {
					this.entity.simBankOfferId = { id: 0, name: 'N/A' };
				}
			}
			if (formFieldValue === 'simBankOfferId') {
				if (entityDelta?.simBankOfferId == null || this.entity?.simBankOfferId == null) {
					this.entity.restrictedUpgradedTo = this.entity.restrictedUpgradedTo?.filter(
						(val) => val.name.toLowerCase().search('sim bank') === -1
					);
				}
			}
			if (
				entityDelta !== undefined &&
				this.offering !== null &&
				entityDelta[formFieldValue] !== this.offering[formFieldValue]
			) {
				if (this.offering[formFieldValue] === undefined && entityDelta[formFieldValue] === null) {
					return;
				}
				this.payload = cloneDeep(entityDelta);
			}
			this.$refs.changeRequestTLOConfig.$refs.observer?.validate().then((valid) => {
				this.$emit('nextStepValidationChange', valid);
			});
		},
		handleEntityUpdated(entity) {
			this.entity = entity;
			if (this.entity?.simBankTransactionFlag && !this.entity?.moveToSimBankAfterDays) {
				this.$refs.changeRequestTLOConfig.simpleSetter('moveToSimBankAfterDays', 90);
			}
			if (!this.entity?.simBankTransactionFlag) {
				const existingAction = this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO).find(
					(action) => action.id === this.offeringId
				);
				if (existingAction?.moveToSimBankAfterDays) {
					delete existingAction.moveToSimBankAfterDays;
					this.$store.dispatch('changeRequest/updateChangeSetAction', existingAction);
				}
				if (this.entity?.moveToSimBankAfterDays) {
					this.$refs.changeRequestTLOConfig.simpleDeleter('moveToSimBankAfterDays');
				}
			}
			this.$refs.changeRequestTLOConfig.$refs.observer?.validate().then((valid) => {
				this.$emit('nextStepValidationChange', valid);
			});
		},
		handlePostChangeRequest(entity) {
			this.$store
				.dispatch('changeRequest/postChangeRequest', {
					id: this.changeRequestId,
					entity,
				})
				.then(() => {
					this.$refs.changeRequestTLOConfig.handleResetEntityDelta();
					this.payload = null;
				});
		},
		getTemplate() {
			RepositoryFactory.get('repoTopLevelOfferingTemplate')
				.get(this.$refs.changeRequestTLOConfig.entity?.templateId)
				.then(({ data: template }) => {
					if (template.involvements) {
						template.involvements = template.involvements.map((characteristic) => ({
							...characteristic,
							tooltipMessageCode:
								'formTLOCharacteristics.' + this.getTloConfigurationFieldTooltip(characteristic),
						}));

						// Check for Rate Plan field to autofill with TLO Name
						const idx = template.involvements.findIndex(
							(involvement) => involvement.name === 'Rate Plan'
						);
						if (idx > -1) {
							template.involvements[idx] = {
								...template.involvements[idx],
								defaultTextValue: this.entity ? this.entity.name : this.offering.name,
							};
						}
					}

					this.$emit('setTemplateCharacteristic', template);
				});
		},
		getSimBankOfferIdValues() {
			RepositoryFactory.get('repoSimBankOfferId')
				.list({})
				.then(({ data }) => {
					this.simBankOfferIdValues = [...data, { id: 0, name: 'N/A' }];
					let selectedOffer;
					if (!this.offering?.simBankOfferId) {
						selectedOffer = {
							id: 0,
							name: 'N/A',
						};
					} else {
						selectedOffer = this.simBankOfferIdValues.find(
							(val) => val.name === this.offering.simBankOfferId
						);
					}

					this.$refs.changeRequestTLOConfig.simpleSetter('simBankOfferId', selectedOffer);
				});
		},
		configureCurrentTloName(currentTloId) {
			if (!isEmpty(this.computedEntity)) {
				const upgrdedTloIndex =
					this.computedEntity.restrictedUpgradedTo &&
					this.computedEntity.restrictedUpgradedTo.findIndex(
						(tloNames) => tloNames.id === 'currentTlo' || tloNames.id === currentTloId
					);
				if (upgrdedTloIndex !== -1 && this.computedEntity.restrictedUpgradedTo) {
					this.computedEntity.restrictedUpgradedTo[upgrdedTloIndex] = {
						id: currentTloId,
						name: this.computedEntity.name,
					};
				}
			}
		},
		getTloConfigurationFieldTooltip(characteristic) {
			const splittedChars = characteristic?.name.split(' ');
			if (splittedChars.length) {
				return splittedChars[0].toLowerCase() + splittedChars.slice(1).join('');
			}
			return;
		},
	},
};
</script>

<style scoped></style>
