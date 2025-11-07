<template>
	<div v-if="!loading">
		<entity-banner
			v-if="showShortfallChargeWarning"
			:banner-text="$t('app.notification.BILLING_AND_TAX_MESSAGE')"
			:icon="globalIcons.label.alert"
			icon-color="#FFB02E"
			banner-color="#FFF4CC"
		/>
		<entity-banner
			class="mb-2"
			v-if="isInvalidCombination"
			:banner-text="$t('app.notification.INVALID_SHORTFALL_COMBINATION')"
			:icon="globalIcons.label.alert"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		{{ TAB_RESTRICTION_MPG_TERMS }}
		<entity-form
			ref="form"
			details-fields-name="formChangeRequestMpgTerms"
			:scenario="getCurrentScenario"
			:action-override="actionOverride"
			:input-entity="getTermsData"
			:default-values-locked="false"
			:default-values="computedValueFormDefaultValues"
			:tab-restriction="TAB_RESTRICTION_MPG_TERMS"
			:dynamic-disabled-config="dynamicDisabledConfig"
			:dynamic-hide-config="dynamicHideConfig"
			disable-actions
			@entity-updated="handleEntityUpdated"
			@entity-updated-delta="handleEntityDelta"
			@entity-updated-field="handleEntityUpdatedField"
		>
			<template v-slot:custom.total="{ formField, entity }">
				<div class="mpgTotal">
					<div class="tmo-typography-12px-regular mr-6">{{ formField.text }}</div>
					<div class="tmo-typography-13px-medium pt-2">{{ formatTotal(entity) }}</div>
				</div>
			</template>
			<template v-slot:custom.view.total="{ entityToView }">
				<div class="tmo-typography-12px-regular mr-6">{{ entityToView.text }}</div>
				<div class="tmo-typography-13px-medium pt-2">{{ formatTotal(entityToView) }}</div>
			</template>
			<template
				v-slot:custom.associatedPartners="{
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
					:value="simpleGetter('associatedPartners')"
					:items="associatedPartnersList"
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
			<template v-slot:custom.view.associatedPartners="{ entityToView }">
				<div
					v-for="associatedPartner in entityToView.associatedPartners"
					:key="associatedPartner.id"
				>
					{{ associatedPartner?.name }}
				</div>
			</template>
			<template
				v-slot:custom.carryoverTo="{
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
					:value="simpleGetter('carryoverTo')"
					:items="carryoverToList"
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
			<template v-slot:custom.view.carryoverTo="{ entityToView }">
				{{ entityToView.carryoverTo?.name }}
			</template>
			<template
				v-slot:custom.feeBasedOn="{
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
					:value="simpleGetter('feeBasedOn')"
					:items="getDictionaries.feeBasedOn"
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
			<template v-slot:custom.view.feeBasedOn="{ entityToView }">
				{{ entityToView.feeBasedOn?.name }}
			</template>
			<template
				v-slot:custom.chargedToInvoice="{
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
					:value="simpleGetter('chargedToInvoice')"
					:items="getDictionaries.chargeToInvoice"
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
			<template v-slot:custom.view.chargedToInvoice="{ entityToView }">
				{{ entityToView.chargedToInvoice?.name }}
			</template>
			<template
				v-slot:custom.chargedShortfallTo="{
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
					:value="simpleGetter('chargedShortfallTo')"
					:items="getDictionaries.chargeShortfallTo"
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
			<template v-slot:custom.view.chargedShortfallTo="{ entityToView }">
				{{ entityToView.chargedShortfallTo?.name }}
			</template>
			<template
				v-slot:custom.shortfallChargeSchedule="{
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
					:value="simpleGetter('shortfallChargeSchedule')"
					:items="shortfallChargeScheduleList"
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
			<template v-slot:custom.view.shortfallChargeSchedule="{ entityToView }">
				{{ entityToView.shortfallChargeSchedule?.name }}
			</template>

			<template v-slot:custom.disclaimer="{ simpleGetter }">
				<v-row v-for="(disclaimer, index) in simpleGetter('disclaimer')" :key="index">
					<v-col>
						<div class="disclaimer-text">
							{{ displayDisclaimer(disclaimer) }}
						</div>
					</v-col>
				</v-row>
			</template>
			<template v-slot:custom.view.disclaimer="{ entityToView }">
				<div v-if="entityToView?.disclaimer?.length">
					<v-row v-for="(disclaimer, index) in entityToView?.disclaimer" :key="index">
						<v-col>
							<div class="disclaimer-text">{{ displayDisclaimer(disclaimer) }}</div>
						</v-col>
					</v-row>
				</div>
				<div v-else>&mdash;</div>
			</template>
		</entity-form>
		<entity-dialog
			v-if="showDialog"
			v-model="showDialog"
			width="440"
			:title="
				showShortfall
					? $t('app.label.tmo.SHORTFALL_CHARGE')
					: $t('app.label.tmo.ASSOCIATED_PARTNER')
			"
			:persistent="true"
			@close="handleCloseDialog(showShortfall)"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{
							showShortfall
								? $t('app.notification.SHORTFALL_CHARGE_INFO')
								: showCriteria
								? $t('app.notification.ASSOCIATED_PARTNER_CRITERIA')
								: $t('app.notification.ASSOCIATED_PARTNERS_INFO')
						}}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								v-if="showShortfall"
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="primary"
								@click="close"
							>
								{{ $t('app.dynamic.buttonNames.Continue') }}
							</v-btn>
							<v-btn
								v-if="!showShortfall"
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="primary"
								@click="showDialog = false"
							>
								{{ $t('app.dynamic.buttonNames.Close') }}
							</v-btn>
						</div>
						<v-btn
							v-if="showShortfall"
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="cancel()"
						>
							{{ $t('app.dynamic.buttonNames.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
	</div>
	<tmo-loader v-else :loading="loading" bigger></tmo-loader>
</template>

<script lang="ts">
import { MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { Component, Vue, Prop, Watch } from 'vue-property-decorator';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { namespace } from 'vuex-class';
import { Partner } from '@/models/Partner.model';
import moment from 'moment';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { MpgDictionary } from '@/models/MpgDictionary.model';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { MpgTermsEntity } from '@/models/MpgTermsEntity.model';
import { TmoObjectType } from '@/models/TmoObjectType.model';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import { SimpleObject } from '@/models/SimpleObject.model';
import { MPG_DISCLAIMER_ID, MPG_PERIOD_TYPE } from '@/utils/mixins/enums/tmo/mpg';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint.vue';

const mpgData = namespace('mpg');
const changeRequest = namespace('changeRequest');
const permission = namespace('permission');

@Component({
	components: {
		EntityForm,
		EntityBanner,
		EntityReferenceFieldAutocomplete,
		EntityDialog,
		EntityFormFieldHint,
		TmoLoader,
	},
})
export default class ChangeRequestMpgTerms extends Vue {
	@Prop({ type: Number })
	public readonly step!: number;

	@Prop()
	public readonly mpgCommitmentData!: any;

	@Prop()
	public readonly isModify!: boolean;

	@Prop()
	public readonly modifyData!: any;

	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	getCurrentPartner!: Partner;

	@changeRequest.Getter
	getChangeRequest!: any;

	@changeRequest.Getter
	getPartnerBilling!: any;

	@mpgData.Getter
	public getDictionaries!: MpgDictionary;

	@mpgData.Getter
	public getMPGId!: string;

	public showShortfallChargeWarning = false;
	public isInvalidCombination = false;
	public associatedPartnersList: TmoObjectType[] = [];
	public primaryPartner!: TmoObjectType | undefined;
	public mpgTerms: MpgTermsEntity = {};
	public shortfallChargeScheduleList: SimpleObject[] = [];
	public carryoverToList: SimpleObject[] = [];
	public TAB_RESTRICTION_MPG_TERMS: string = TAB_RESTRICTION_KEYS.MPG_TERMS;
	public billingTaxData: any = {};
	public loading = false;
	public showCriteria = false;
	public showDialog = false;
	public showShortfall = false;
	public associatedPartnersLength: number | undefined = 0;
	public previousMpgObject: any = {};
	public shortFallChange = false;

	get actionOverride() {
		if (!this.isModify) {
			return isEmpty(this.mpgTerms) ? 'create' : 'edit';
		} else {
			const selectedEntityStatus = this.modifyData?.status?.toUpperCase();

			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		}
	}

	get dynamicDisabledConfig() {
		return {
			shortfallChargeSchedule: () => !this.isModify,
			mpgName: () => !this.isModify,
			primaryPartner: () => this.isModify,
			historicalAttainedAmount: () => !this.getTermsData?.appliedDate,
		};
	}

	get dynamicHideConfig() {
		return {
			['earlyTerminationDate']: () => {
				return this.isModify;
			},
			['startDate']: () => {
				return this.isModify;
			},
			['endDate']: () => {
				return this.isModify;
			},
		};
	}

	get currentPartner() {
		return cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
	}

	get computedValueFormDefaultValues() {
		return {
			primaryPartner:
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.name ||
				this.getCurrentPartner?.name ||
				'',
		};
	}

	get getTermsData() {
		if (this.mpgCommitmentData) {
			return {
				...this.mpgTerms,
				total: this.mpgCommitmentData,
			};
		} else {
			return this.shortFallChange ? { ...this.mpgTerms, total: 0 } : this.mpgTerms;
		}
	}

	get getCurrentScenario() {
		return SCENARIO_KEYS_ENUM.MODIFY_ENTITY; // TODO: Change here to support modify entities once we have MPG modify support
	}

	get isIotcc() {
		return this.getCurrentPartner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC;
	}

	@Watch('step')
	onStepChanged(step: number, prevStep: number) {
		if (prevStep === 1) {
			if (!this.isModify) {
				this.saveData();
			}
		}
		if (prevStep === 2) {
			this.shortFallChange = false;
		}
	}

	@Watch('modifyData')
	onDataUpdated(newData, prevData) {
		this.mpgTerms = newData;
		this.mpgTerms.primaryPartner =
			typeof newData.primaryPartner === 'string'
				? newData.primaryPartner
				: newData.primaryPartner?.name ?? '';
		if (newData.validFrom !== prevData.validFrom) {
			this.fetchAssociatedPartners();
		}
	}

	async mounted() {
		this.$emit('nextStepValidationChange', false);
		this.loading = true;

		await this.fetchMpgTermsDictionaries();
		await this.fetchAssociatedPartners();

		this.shortfallChargeScheduleList = cloneDeep(this.getDictionaries?.chargeShortfallSchedule);
		this.carryoverToList = cloneDeep(this.getDictionaries?.excessCarryOverTo);

		this.setDefaultFieldsValues();
		this.checkCombination();

		this.loading = false;
		this.$emit('nextStepValidationChange', true);

		if (!isEmpty(this.mpgTerms)) {
			this.$refs?.form?.$refs?.observer?.validate().then((valid) => {
				this.$emit('nextStepValidationChange', valid);
			});
		} else {
			this.$emit('nextStepValidationChange', false);
		}
	}

	async fetchMpgTermsDictionaries() {
		if (Object.values(this.getDictionaries).every((dict) => dict.length)) {
			return;
		}

		const { data: excessCarryOverTo } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('excess-carry-over-to');
		const { data: feeBasedOn } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('fee-based-on');
		const { data: chargeToInvoice } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('charge-to-invoice');
		const { data: chargeShortfallTo } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('charge-shortfall-to');
		const { data: chargeShortfallSchedule } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('charge-shortfall-schedule');
		const { data: invoiceTypes } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getInvoiceTypes('invoice-types');

		const dictData: MpgDictionary = {
			excessCarryOverTo,
			feeBasedOn,
			chargeToInvoice,
			chargeShortfallTo,
			chargeShortfallSchedule,
			invoiceTypes,
		};
		this.$store.dispatch('mpg/setDictionariesValues', dictData);
		invoiceTypes?.map((invoice) => {
			invoice.type = 'Dictionary';
			invoice.dictionaryType = 'invoiceType';
			invoice.dictionaryValue = invoice.id;
			invoice.displayName = invoice.name;
			invoice.value = invoice.id;
			invoice.text = `${invoice.id} - ${invoice.name}`;
		});
		const payload = {
			listName: 'invoiceType',
			data: invoiceTypes,
		};
		this.$store.dispatch('dictionary/setDictionaries', payload);
	}

	async fetchAssociatedPartners() {
		this.billingTaxData = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
		const billCycleRunDateId =
			this.billingTaxData?.billCycleRunDateId ?? this.getPartnerBilling?.billCycleRunDateId ?? '';
		const billPeriodCloseDateId =
			this.billingTaxData?.billPeriodCloseDateId ??
			this.getPartnerBilling?.billPeriodCloseDateId ??
			'';
		const billDateId = this.isIotcc ? billCycleRunDateId : billPeriodCloseDateId;
		if (billDateId) {
			const { data: associatedPartners } = await RepositoryFactory.get(
				'repoMpgDictionaries'
			).getAssociatedPartnersValues(
				billDateId,
				this.getMPGId,
				moment(this.modifyData?.validFrom).toDate(),
				this.isIotcc,
				this.isModify
			);

			this.associatedPartnersList = cloneDeep(associatedPartners);
			if (this.getCurrentPartner?.id) {
				this.associatedPartnersList = this.associatedPartnersList.filter(
					(partner) => partner.id !== this.getCurrentPartner?.id
				);
			}
		}
	}

	handleCloseDialog(showShortfall) {
		if (showShortfall) {
			this.cancel();
		} else {
			this.showDialog = false;
		}
	}

	displayDisclaimer(disclaimer) {
		if (
			disclaimer?.id === MPG_DISCLAIMER_ID.HISTORICAl_DISCLAIMER &&
			!this.getTermsData?.historicalAttainedAmount
		) {
			return;
		}
		return disclaimer?.name;
	}

	async fetchDisclaimerData(
		chargeShortfallTo: string,
		chargeToInvoice: string,
		showInvoiceProgress: boolean
	) {
		const form: any = this.$refs.form;

		const { data: disclaimerData } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDisclaimer(
			moment(this.modifyData?.validFrom).toDate() ?? null,
			chargeShortfallTo,
			chargeToInvoice,
			showInvoiceProgress,
			this.isIotcc
		);
		this.$emit('updateModify', { ...this.mpgTerms, disclaimer: disclaimerData });
		form.simpleSetter('disclaimer', disclaimerData);
	}

	setDefaultFieldsValues() {
		const form: any = this.$refs.form;

		if (this.actionOverride === 'edit') {
			// TODO: Add logic to get data from partner property (modify)
		} else {
			if (this.getMPGId) {
				const mpgAction = this.getChangeSetPayloadByActionAndId(
					this.getMPGId,
					WIZARD_ACTIONS.UPSERT_MPG
				);

				if (!this.isModify) {
					this.mpgTerms = cloneDeep(mpgAction?.mpgTerms?.[0]) ?? {};
				} else {
					this.mpgTerms = this.modifyData;
				}
				if (
					this.billingTaxData?.billPeriodCloseDateId &&
					this.mpgTerms?.associatedPartners &&
					this.billingTaxData?.billPeriodCloseDateId !== this.mpgTerms?.billPeriodCloseDateId
				) {
					this.showDialog = true;
					this.mpgTerms.associatedPartners = [];
				}

				const primaryPartner =
					typeof this.mpgTerms.primaryPartner === 'string'
						? this.mpgTerms.primaryPartner
						: this.mpgTerms.primaryPartner?.name ?? '';
				if (typeof this.mpgTerms.primaryPartner !== 'string') {
					this.primaryPartner = {
						name: this.mpgTerms.primaryPartner?.name ?? '',
						id: this.mpgTerms.primaryPartner?.id ?? '',
						type: 'Partner',
					};
				}

				this.mpgTerms.primaryPartner = primaryPartner;
			} else {
				const partnerData = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);

				if (this.getCurrentPartner) {
					this.primaryPartner = {
						name: this.getCurrentPartner?.name,
						id: this.getCurrentPartner.id,
						type: 'Partner',
					};
				} else {
					this.primaryPartner = { name: partnerData?.name, id: partnerData?.id, type: 'Partner' };
				}

				form?.simpleSetter(
					'primaryPartner',
					this.getCurrentPartner?.name ? this.getCurrentPartner?.name : partnerData?.name ?? ''
				);

				this.mpgTerms = {
					primaryPartner: this.primaryPartner.name,
					total: 0,
					showProgress: true,
				};
			}
		}
	}

	handleEntityDelta({ entityDelta, formFieldValue }) {
		this.previousMpgObject = this.getChangeSetPayloadByActionAndId(
			this.getMPGId,
			WIZARD_ACTIONS.UPSERT_MPG
		);
		if (
			formFieldValue === 'shortfallChargeSchedule' &&
			!isEmpty(this.previousMpgObject) &&
			entityDelta[formFieldValue] &&
			this.previousMpgObject?.mpgTerms?.[0]?.shortfallChargeSchedule?.id !==
				entityDelta[formFieldValue]?.id
		) {
			this.showDialog = true;
			this.showShortfall = true;
		}
		if (
			formFieldValue === 'associatedPartners' &&
			this.isModify &&
			this.associatedPartnersLength &&
			this.associatedPartnersLength < entityDelta[formFieldValue]?.length
		) {
			this.showDialog = true;
			this.showCriteria = true;
		}
		this.$refs?.form?.$refs?.observer?.validate().then((valid) => {
			this.$emit('nextStepValidationChange', valid);
		});
	}

	handleEntityUpdatedField({ entity, formFieldValue }) {
		if (formFieldValue === 'carryoverTo' || formFieldValue === 'shortfallChargeSchedule') {
			this.checkCombination();
		}

		if (
			formFieldValue === 'chargedToInvoice' ||
			formFieldValue === 'chargedShortfallTo' ||
			formFieldValue === 'showProgress'
		) {
			this.fetchDisclaimerData(
				entity?.chargedShortfallTo?.id,
				entity?.chargedToInvoice?.id,
				entity?.showProgress
			);
		}
	}

	handleEntityUpdated(entity: MpgTermsEntity) {
		this.associatedPartnersLength = this.mpgTerms?.associatedPartners?.length;
		this.mpgTerms = cloneDeep(entity);
		if (this.isModify) {
			this.$emit('updateModify', entity);
		}
	}

	cancel() {
		this.showDialog = false;
		this.showShortfall = false;
		const form: any = this.$refs.form;
		this.mpgTerms.total = this.previousMpgObject?.mpgTerms?.[0]?.total;
		form?.simpleSetter(
			'shortfallChargeSchedule',
			this.previousMpgObject?.mpgTerms?.[0]?.shortfallChargeSchedule ?? {}
		);
		form?.simpleSetter('total', this.previousMpgObject?.mpgTerms?.[0]?.total ?? 0);
		form.handleEntityChange();
		this.mpgTerms.shortfallChargeSchedule =
			this.previousMpgObject?.mpgTerms?.[0]?.shortfallChargeSchedule ?? {};
		this.checkCombination();
		this.shortFallChange = false;
	}

	close() {
		this.mpgTerms.total = 0;
		this.showDialog = false;
		this.showShortfall = false;
		this.shortFallChange = true;
		this.$emit('mpgCommitmentData', 0);
		this.checkCombination();
	}

	async saveData() {
		const form: any = this.$refs.form;
		let entityToSave: MpgTermsEntity = cloneDeep(form.entity);
		entityToSave.shortFallChange = false;
		this.$emit('mpgTermData', entityToSave);
		entityToSave.billPeriodCloseDateId =
			this.billingTaxData?.billPeriodCloseDateId ??
			this.getPartnerBilling?.billPeriodCloseDateId ??
			'';

		if (!isEmpty(entityToSave)) {
			entityToSave = { ...entityToSave, primaryPartner: this.primaryPartner };

			const existingMpg = this.getChangeSetPayloadByActionAndId(
				this.getMPGId,
				WIZARD_ACTIONS.UPSERT_MPG
			);
			if (!isEmpty(existingMpg)) {
				let payload = {
					...existingMpg,
					mpgTerms: [{ ...existingMpg.mpgTerms[0], ...entityToSave }],
				};

				if (payload.qrList && entityToSave?.associatedPartners) {
					payload.qrList = [
						{
							entities: cloneDeep(
								payload.qrList[0].entities.filter((el) => {
									return (
										entityToSave?.associatedPartners
											?.map((partner) => partner.id)
											.includes(el.partner.id) || el.partner.id === this.currentPartner?.id
									);
								})
							),
						},
					];
				}

				if (this.shortFallChange && payload?.commitments) {
					payload.commitments = [];
					this.shortFallChange = false;
				}

				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_MPG,
					payload,
				});
			} else {
				const uniqueId = await generateUniqueId();
				const payload = { id: uniqueId, mpgTerms: [entityToSave] };
				await this.$store.dispatch('mpg/setMPGId', uniqueId);
				await this.$store.dispatch('mpg/setMPGStatus', TABLE_CATEGORIES.NEW);
				await this.$store.dispatch('changeRequest/addToChangeSet', {
					action: WIZARD_ACTIONS.UPSERT_MPG,
					payload,
				});
			}
		}
	}

	formatTotal(entity) {
		if (entity.hasOwnProperty('total') && !isNaN(entity.total)) {
			return entity.total?.toLocaleString('en-US', { minimumFractionDigits: 2 });
		}
	}

	checkCombination() {
		this.isInvalidCombination =
			(this.mpgTerms?.shortfallChargeSchedule?.name === MPG_PERIOD_TYPE.CHARGE_PERIOD &&
				this.mpgTerms?.carryoverTo?.name === MPG_PERIOD_TYPE.COMMITMENT_PERIOD) ||
			(this.mpgTerms?.shortfallChargeSchedule?.name === MPG_PERIOD_TYPE.COMMITMENT_PERIOD &&
				this.mpgTerms?.carryoverTo?.name === MPG_PERIOD_TYPE.CHARGE_PERIOD) ||
			(this.mpgTerms?.shortfallChargeSchedule?.name === MPG_PERIOD_TYPE.COMMITMENT_PERIOD &&
				this.mpgTerms?.carryoverTo?.name === MPG_PERIOD_TYPE.BOTH) ||
			(this.mpgTerms?.shortfallChargeSchedule?.name === MPG_PERIOD_TYPE.CHARGE_PERIOD &&
				this.mpgTerms?.carryoverTo?.name === MPG_PERIOD_TYPE.BOTH);
	}
}
</script>

<style scoped lang="scss">
.mpgTotal {
	background: #f2f3f5;
	padding-left: 10px;
	padding-top: 5px;
	padding-bottom: 5px;
	border-radius: 5px;
	color: #929aa9;
	height: 55px;
	div:first-child {
		font-size: 11px;
	}
	div:last-child {
		font-size: 12px;
	}
}

.disclaimer-text {
	font-style: italic;
}
::v-deep(.container:first-child > .row:last-child > .overflow-hidden > .row > .value-col) {
	max-width: 100% !important;
}
</style>
