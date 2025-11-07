<template>
	<div>
		<entity-form
			v-if="!loading"
			ref="form"
			details-fields-name="formChangeRequestBrpsTerms"
			:action-override="actionOverride"
			:input-entity="getBrpsTerms"
			:dynamic-hide-config="dynamicHideConfig"
			:dynamic-disabled-config="dynamicDisabledConfig"
			:tab-restriction="TAB_RESTRICTION_BRPS_TERMS"
			@entity-updated="handleEntityUpdated"
			:default-values-locked="false"
			:default-values="computedValueFormDefaultValues"
			disable-actions
		>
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
					:items="getDictionaries?.chargeToInvoice"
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
					:items="getDictionaries?.chargeShortfallTo"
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
					:items="getDictionaries?.chargeShortfallSchedule"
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
		</entity-form>
		<tmo-loader v-else :loading="loading" bigger></tmo-loader>
	</div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { BrpsDictionary } from '@/models/BrpsDictionary.model';
import { namespace } from 'vuex-class';
import EntityForm from '@/components/commons/EntityForm.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { Partner } from '@/models/Partner.model';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { BrpsTerms } from '@/models/BrpsTermsModels.model';
import { MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import moment from 'moment-timezone';
import Formatters from '@/utils/Formatters';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';

const brpsData = namespace('brps');
const changeRequest = namespace('changeRequest');

@Component({
	components: { EntityForm, EntityReferenceFieldAutocomplete, TmoLoader },
})
export default class ChangeRequestBrpsTerms extends Vue {
	public TAB_RESTRICTION_BRPS_TERMS = TAB_RESTRICTION_KEYS.BRPS_TERMS;
	@brpsData.Getter
	public getDictionaries!: BrpsDictionary;

	@brpsData.Getter
	public getBrpsId!: string;

	@brpsData.Getter
	public getBrpsTargetId!: string;

	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	getCurrentPartner!: Partner;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	public brpsTerms: BrpsTerms = {};
	public loading = false;

	@Prop()
	public readonly isModify!: boolean;

	@Prop()
	public readonly modifyData!: any;

	@Prop({ type: Number })
	public readonly step!: number;

	@Watch('step')
	onStepChanged(step: number, prevStep: number) {
		if (prevStep === 1) {
			if (!this.isModify) {
				this.saveData();
			}
		}
	}

	@Watch('modifyData')
	onDataUpdated(newData, prevData) {
		this.brpsTerms = newData;
		this.brpsTerms.primaryPartner =
			typeof newData.primaryPartner === 'string'
				? { name: newData.primaryPartner }
				: newData.primaryPartner;
	}

	get currentPartner() {
		return cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
	}

	get actionOverride() {
		if (!this.isModify) {
			return isEmpty(this.brpsTerms) ? 'create' : 'edit';
		} else {
			const selectedEntityStatus = this.modifyData?.status?.toUpperCase();

			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		}
	}

	get getBrpsTerms() {
		return cloneDeep(this.brpsTerms);
	}

	get dynamicHideConfig() {
		return {
			['brpsTermStartDate']: () => {
				return this.isModify;
			},
			['brpsTermEndDate']: () => {
				return this.isModify;
			},
		};
	}

	get dynamicDisabledConfig() {
		return {
			shortfallChargeSchedule: () => !this.isModify,
			brpsName: () => !this.isModify,
			shortfallDuration: () => !this.isModify,
		};
	}

	get computedValueFormDefaultValues() {
		let { id, name } = this.getCurrentPartner?.id
			? this.getCurrentPartner
			: this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return {
			brpsTargetSetId: this.getBrpsTargetId,
			primaryPartner: { id: id, name: name },
			shortfallChargeSchedule: { id: 'Billing Cycle', name: 'Billing Cycle' },
			chargedShortfallTo: { id: 'Current', name: 'Current' },
			chargedToInvoice: {
				id: 'Current',
				name: 'Current',
			},
		};
	}

	async mounted() {
		this.loading = true;
		await this.fetchBrpsTermsDictionaries();
		await this.setDefaultFieldsValues();
		this.loading = false;
	}

	async setDefaultFieldsValues() {
		if (this.getBrpsId) {
			const brpsAction = this.getChangeSetPayloadByActionAndId(
				this.getBrpsId,
				WIZARD_ACTIONS.UPSERT_BRPS
			);

			if (!this.isModify) {
				this.brpsTerms = cloneDeep(brpsAction?.brpsTerms?.[0]) ?? {};
			}
		}

		if (this.getBrpsTargetId) {
			this.brpsTerms.brpsTargetSetId = this.getBrpsTargetId;
		}
	}

	handleEntityUpdated(entity) {
		this.brpsTerms = cloneDeep(entity);
		if (this.isModify) {
			this.$emit('updateModify', entity);
		}
	}

	async fetchBrpsTermsDictionaries() {
		if (Object.values(this.getDictionaries).every((dict) => dict.length)) {
			return;
		}

		const { data: chargeToInvoice } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('brps-charge-to-invoice');

		const { data: chargeShortfallTo } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('brps-charge-shortfall-to');

		const { data: chargeShortfallSchedule } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getDictionaryValues('brps-charge-shortfall-schedule');

		const { data: invoiceTypes } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getInvoiceTypes('invoice-types');

		const dictData: BrpsDictionary = {
			chargeToInvoice,
			chargeShortfallTo,
			chargeShortfallSchedule,
			invoiceTypes,
		};

		this.$store.dispatch('brps/setDictionariesValues', dictData);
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

	async saveData() {
		const form: any = this.$refs.form;
		let entityToSave = cloneDeep(form.entity);
		entityToSave.shortFallChange = false;

		if (this.brpsTerms?.['brpsTermStartDate']) {
			entityToSave.brpsTermEndDate = moment(this.brpsTerms?.['brpsTermStartDate'])
				.add(entityToSave.brpsDuration, 'month')
				.format(Formatters.DATE_FORMAT);
		}

		if (!isEmpty(entityToSave)) {
			const existingBrps = this.getChangeSetPayloadByActionAndId(
				this.getBrpsId,
				WIZARD_ACTIONS.UPSERT_BRPS
			);
			if (!isEmpty(existingBrps)) {
				let payload = {
					...existingBrps,
					brpsTerms: [{ ...existingBrps.brpsTerms[0], ...entityToSave }],
				};

				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_BRPS,
					payload,
				});
			} else {
				const uniqueId = await generateUniqueId();
				const payload = { id: uniqueId, brpsTerms: [entityToSave] };
				await this.$store.dispatch('brps/setBrpsId', uniqueId);
				await this.$store.dispatch('brps/setBrpsStatus', TABLE_CATEGORIES.NEW);
				await this.$store.dispatch('changeRequest/addToChangeSet', {
					action: WIZARD_ACTIONS.UPSERT_BRPS,
					payload,
				});
			}
		}
	}
}
</script>

<style scoped></style>
