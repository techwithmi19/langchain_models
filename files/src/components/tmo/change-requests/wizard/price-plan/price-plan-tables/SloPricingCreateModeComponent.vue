<template>
	<div class="slo-pricing-create-form">
		<template>
			<v-card-title class="tmo-typography-15px-medium">
				{{ $t('app.label.tmo.SLO_PRICE_PLAN_PARAMETERS') }}
			</v-card-title>
			<entity-form
				ref="sloPricePlanParameter"
				details-fields-name="formChangeRequestSLOPP"
				:action-override="actionOverride"
				:input-entity="sloPricingInputEntity"
				disable-controls
				:dynamic-hide-and-nullify-config="dynamicHideInDetailsConfig"
				:dynamic-disabled-config="dynamicDisabledConfig"
				:default-values="defaultValues"
				:tab-restriction="TAB_RESTRICTION_SLO_PRICE_PLAN"
				:default-values-locked="false"
				@entity-updated-delta="handleEntityDelta"
				@entity-updated="handleEntityUpdated"
			>
				<template
					v-slot:custom.sloName="{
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
						:value="simpleGetter('sloName')"
						:items="pricePlanSloNames"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:lazy-limit="limit"
						:lazy-offset="offset"
						:lazy-max-items="totalItemsCount"
						lazy
						:background-color="backgroundColor"
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@loadMore="handleLoadMore"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.tloPricePlansAssociation="{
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
						:value="simpleGetter('tloPricePlansAssociation')"
						:items="tloPricePlanNames"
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
					v-slot:custom.sloPricingType="{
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
						:value="simpleGetter('sloPricingType')"
						:items="sloPricingTypes"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:loading="isLoadingSlo"
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.invoiceLineItem="{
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
				<template v-slot:custom.prorateMRC="{ formField }">
					<span class="price-plan-configuration__entity tmo-typography-12px-regular mr-6 mb-3">{{
						formField.text
					}}</span
					><span class="price-plan-configuration__entity tmo-typography-13px-medium">{{
						proRateValue ? 'Enabled' : 'Disabled'
					}}</span>
				</template>
			</entity-form>
		</template>
		<v-divider />
		<template>
			<v-card-title class="tmo-typography-15px-medium">
				{{ $t('app.label.tmo.SLO_PRICING_CONFIGURATION') }}
			</v-card-title>
			<entity-form
				ref="sloPricePlanConfigurationForm"
				details-fields-name="formChangeRequestSLOPPConfiguration"
				:action-override="actionOverride"
				:dynamic-disabled-config="dynamicDisabledConfigConfigurationForm"
				:input-entity="sloPricingInputEntity"
				:default-values="computedDefaultConfigurationValues"
				:tab-restriction="TAB_RESTRICTION_SLO_PRICE_PLAN"
				:dynamic-hide-and-nullify-config="hideNullifyConfig"
				disable-controls
				@entity-updated-delta="handleEntityDelta"
				@entity-updated="handleEntityUpdatedConfiguration"
			/>
		</template>
	</div>
</template>

<script lang="ts">
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { WIZARD_ACTIONS, WIZARD_PAYLOAD_ACTION } from '@/utils/mixins/enums/tmo/wizard-actions';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { cloneDeep, isEmpty } from 'lodash-es';
import { PRICE_PLAN_CONFIGURATION_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

const changeRequest = namespace('changeRequest');

@Component({
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
})
export default class SloPricingCreateModeComponent extends Vue {
	// TODO: Remove all hard-coded NBIOT values and move all field validations to backend
	public invoiceLineItems: Array<string> = [];
	public payload: any;
	public entity: any;
	public offset: any = 0;
	public limit: any = 10;
	public entityPricingConfiguration: any = {};
	public mrcValue = '';
	public displayOnInvoiceValue = false;
	public proRateValue = false;
	public existingPricePlans: any = [];
	public deleteOnInvoiceValue = false;
	public deleteProRateValue = false;
	public allSloNames: any = [];
	public sloNamesCreated: any = [];
	public sloNamesModify: any = [];
	public pricePlansModify: any = [];
	public nbiotTypes: any = ['NBIOT Block', 'NBIOT Auto Recharge'];
	public selectedSloName: any = {};
	public totalItemsCount: any = 0;
	public bucketDepletionSlo: any = '9150743288765216274';
	public isSuspendBucked = false;
	public nbiotMonthlyValue: any = ['9154405290265999547', '9164556607513967985'];
	public nbiotValues: any = [
		'9151655335265839127',
		'9151655335265839171',
		'9150743288765216290',
		'9150743288765216181',
		'9154405290265999547',
		'9155737747265864853',
	];
	public TAB_RESTRICTION_SLO_PRICE_PLAN: string = TAB_RESTRICTION_KEYS.SLO_PRICING;
	public nbMonthlyAnnualTemplateValue: any = ['9163322270665832222', '9163322270665832117'];
	public slosTypes: any = [];
	public glAccountInfo: any = [];
	public defaultValues: any = {};
	public isLoadingSlo = false;
	public displayInvoiceSloTypes = ['Standard Recurring (Prorated)', 'Flat Fee (non-Prorated)'];

	private exclusiveSloChangeSet: any = [];

	@Watch('selectedSloName', { immediate: true })
	async updateSloName(selectedSloName) {
		if (this.isNbMonthlyAnnualTemplate) {
			this.$refs?.sloPricePlanParameter?.simpleSetter('taxCategory', {
				id: '35',
				name: '12|1  -  Internet Services|Internet Access',
			});
		}

		this.$refs?.sloPricePlanParameter?.simpleSetter(
			'pricePlanName',
			`${selectedSloName?.name}_<SEQ>`
		);

		if (this.isNbiotSloName()) {
			const id = this.getCustomSelectedSloId(selectedSloName?.id);

			if (!this.nbiotMonthlyValue.includes(id)) {
				await this.getSlo();
			}
		}

		if (!selectedSloName) {
			this.$refs?.sloPricePlanParameter?.simpleDeleter('pricePlanName');
			this.$refs?.sloPricePlanParameter?.simpleDeleter('invoiceLineItem');
			this.$refs?.sloPricePlanParameter?.simpleDeleter('taxCategory');
			this.invoiceLineItems = [];
			this.handleResetEntityDelta();
		}
		this.getPricePlansBySlo();

		this.defaultValues = cloneDeep(this.computedDefaultValues);
	}
	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	public getActionsByName!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@Prop() readonly sloPricePlan!: any;
	@Prop() readonly slosPricePlan!: any;

	get actionOverride(): string {
		return isEmpty(this.sloPricePlan) ? 'create' : 'edit';
	}

	get dynamicHideInDetailsConfig(): any {
		return {
			mrcCharge: (_) => this.isNbiotSloName(),
			invoiceLineItem: (_) => !this.isNbiotSloName(),
			displayOnInvoice: () => !this.isNbiotSloName(),
		};
	}

	get sloPricingInputEntity(): any {
		if (this.sloPricePlan && this.sloPricePlan.mrc) {
			this.mrcValue = this.sloPricePlan.mrc;
		}
		return !isEmpty(this.sloPricePlan) ? cloneDeep(this.sloPricePlan) : cloneDeep({});
	}
	get dynamicDisabledConfig(): any {
		return {
			pricePlanCategory: () => !this.isNbiotSloName(),
			sloPricingType: () => !this.isNbiotSloName(),
			mrcCharge: () => !this.isNbiotSloName(),
			taxCategory: () =>
				!this.mrcValue || this.mrcValue === '' ? false : !this.isNbMonthlyAnnualTemplate,
		};
	}

	get dynamicDisabledConfigConfigurationForm(): any {
		return { mrc: () => !this.isNbiotSloName() };
	}

	get hideNullifyConfig(): any {
		return {
			validFrom: () => false,
		};
	}

	get isNbMonthlyAnnualTemplate(): boolean {
		const sloList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) ?? [];
		if (sloList?.length && this.selectedSloName?.id) {
			const slo = sloList.find((x) => x.childProductOfferingId === this.selectedSloName.id);
			const tloList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO);
			const templateId = tloList.find((x) => x.id === slo?.parentProductOfferingId)?.templateId;
			if (templateId) {
				return this.nbMonthlyAnnualTemplateValue.includes(templateId);
			}

			const sloExclusiveList =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO) ?? [];

			if (!templateId && !sloExclusiveList.length) {
				return sloList
					?.filter((x) => x.childProductOfferingId === this.selectedSloName.id)?.[0]
					.slo?.toLocaleLowerCase()
					?.includes('nbiot');
			}

			const sloExclusive = sloExclusiveList.find((item) => item.id === this.selectedSloName.id);

			return this.nbiotValues.includes(sloExclusive?.templateId);
		}

		return this.nbiotValues.includes(this.selectedSloName?.id);
	}

	get computedDefaultValues() {
		if (this.actionOverride !== 'create') {
			return {};
		}

		const id = this.getCustomSelectedSloId(this.selectedSloName?.id);
		return {
			displayOnInvoice: this.displayOnInvoiceValue,
			sloPricingType: this.isNbiotSloName(id)
				? this.getDefaultPricingType(id)
				: this.entity?.sloPricingType ?? null,
			prorateMRC: this.proRateValue,
			mrcCharge: this.nbiotMonthlyValue.includes(id) ? true : !this.isSuspendBucked,
			pricePlanCategory: this.isNbiotSloName(id)
				? {
						id: 'Misc Charge',
						name: 'Misc Charge',
				  }
				: null,
		};
	}

	get computedDefaultConfigurationValues(): any {
		return {
			mrc: this.isNbiotSloName() ? 0 : null,
		};
	}

	get pricePlanSloNames(): any {
		let storeValues = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO).filter(
			(slo) => slo.billable
		);

		this.allSloNames = [...this.allSloNames, ...storeValues];

		storeValues = storeValues.map((el) => ({
			id: el.childProductOfferingId,
			name: el.slo,
		}));
		return [...new Set([...storeValues, ...this.sloNamesModify])].filter(
			(el) => !this.sloNamesCreated.includes(el.id) || el.id === this.sloPricePlan?.sloName?.id
		);
	}

	get sloPricingTypes(): any {
		if (!this.isNbiotSloName()) {
			return this.slosTypes
				.filter((el) => !this.nbiotTypes.includes(el.id))
				.map((el) => ({
					id: el.id,
					name: el.name,
				}));
		}
		return this.slosTypes.map((el) => ({
			id: el.id,
			name: el.name,
		}));
	}

	get tloPricePlanNames(): any {
		const changeSetPricePlans = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);

		// Gather new SLO Associations and filter them based on the currently selected SLO
		const newSloAssociations = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) ?? [];
		const sloAssociationParentIds = newSloAssociations
			.filter((item) => item.slo === this.selectedSloName?.name)
			?.map((slo) => slo.parentProductOfferingId);

		// Gather existing PPs that were edited and contain the TLO associated with the currently selected SLO
		const compatibleEditedPricePlans = changeSetPricePlans?.filter(
			(prop) => !!prop.tloNames?.find((tlo) => sloAssociationParentIds?.includes(tlo.id))
		);

		return [...compatibleEditedPricePlans, ...this.pricePlansModify].map((el) => ({
			id: el.id,
			name: el.name ?? el.tariffDesc,
		}));
	}

	isNbiotSloName(id?: number): boolean {
		if (!id) {
			id = this.getCustomSelectedSloId(this.selectedSloName?.id);
		}
		return this.nbiotValues.includes(id);
	}

	getDefaultPricingType(id: number): any {
		let returnValue;
		const ref: any = this.$refs.sloPricePlanParameter;
		if (this.isNbiotSloName()) {
			if (this.nbiotMonthlyValue.includes(id)) {
				returnValue = {
					id: 'NBIOT Auto Recharge',
					name: 'NBIOT Auto Recharge',
					ppaID: '2',
				};
			} else if (this.isSuspendBucked) {
				returnValue = {
					id: 'NBIOT Block',
					name: 'NBIOT Block',
					ppaID: '2',
				};
			} else {
				returnValue = {
					id: 'NBIOT Auto Recharge',
					name: 'NBIOT Auto Recharge',
					ppaID: '2',
				};
			}
		}
		if (this.isNbiotSloName()) {
			this.getDisplayOnInvoiceValue('displayoninvoice', returnValue?.name);
			this.getProRateValue('proratemrc', returnValue?.name);
		}
		ref.simpleSetter('sloPricingType', returnValue);
		return returnValue;
	}

	created() {
		this.exclusiveSloChangeSet =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO) ?? [];

		this.getSlosTypes();
		if (this.slosPricePlan?.length) {
			this.sloNamesCreated = this.slosPricePlan?.map((el) => el.sloName?.id || el.sloId);
		}
		if (this.getCurrentPartner) {
			this.getSloNames();
			this.fetchTloPricePlans();
		}
		if (this.sloPricePlan) {
			this.proRateValue = this.sloPricePlan?.prorateMRC ?? false;
			this.handleEntityUpdated(this.sloPricePlan);
		}
	}
	mounted() {
		if (this.actionOverride !== 'create') {
			this.checkValidate();
		} else {
			this.$emit('nextStepValidationChange', false);
		}
		this.fetchGlAccountInfo();
	}
	async fetchTloPricePlans() {
		try {
			let { data: entity } = await RepositoryFactory.get('repoPricePlanList').getTloPricePlan(
				this.getCurrentPartner?.id
			);
			entity = entity?.map((item) => {
				return { ...item, name: item?.tariffDesc ?? item?.name };
			});
			this.existingPricePlans = entity;
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	public getSlosTypes() {
		RepositoryFactory.get('repoSLOPricingType')
			.listTypes(10, 0)
			.then(({ data: types }) => {
				this.slosTypes = types;
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	public async handleEntityDelta({ entityDelta, formFieldValue }): void {
		if (formFieldValue === 'sloName' || formFieldValue === 'sloPricingType') {
			this.setGlAccountInfo(false);
		}
		if (formFieldValue === 'sloName') {
			await this.fetchGlAccountInfo();
			this.setGlAccountInfo(true);
		}
		if (formFieldValue === 'sloPricingType') {
			this.setGlAccountInfo(true);
		}
		if (
			entityDelta !== undefined &&
			(formFieldValue === 'sloPricingType' || formFieldValue === 'sloName')
		) {
			this.getDisplayOnInvoiceValue('displayoninvoice', this.entity?.sloPricingType?.name);
			this.getProRateValue('proratemrc', this.entity?.sloPricingType?.name);
		}
		if (
			entityDelta !== undefined &&
			this.sloPricingInputEntity !== null &&
			entityDelta[formFieldValue] !== this.sloPricingInputEntity[formFieldValue]
		) {
			if (
				this.sloPricingInputEntity[formFieldValue] === undefined &&
				entityDelta[formFieldValue] === null
			) {
				return;
			}
			this.payload = { ...this.payload, ...entityDelta };
		}
		this.checkValidate();
	}

	public handleLoadMore(): void {
		this.offset = this.offset + this.limit;
		this.getSloNames();
	}

	public getCustomSelectedSloId(id) {
		let selectedId = id;
		if (this.exclusiveSloChangeSet?.length) {
			const filteredSlo = this.exclusiveSloChangeSet.filter((x) => x.id === id);
			if (filteredSlo?.length) {
				selectedId = filteredSlo[0]?.templateId;
			}
		}
		return selectedId;
	}

	public async getSlo() {
		this.isLoadingSlo = true;
		let id = this.getCustomSelectedSloId(this.selectedSloName?.id);
		await RepositoryFactory.get('repoSecondLevelOffering')
			.get(id)
			.then(({ data: slo }) => {
				let bucketChar = slo.characteristics?.find(
					(el) => el.offeringCharacteristic?.id === this.bucketDepletionSlo
				);
				this.isSuspendBucked = bucketChar?.defaultListValue?.name === 'Suspend' || false;
				this.isLoadingSlo = false;
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	public handleEntityUpdated(entity): void {
		this.selectedSloName = entity?.sloName;
		if (
			entity?.sloPricingType?.id === 'MRCFlatFee' ||
			entity?.sloPricingType?.id === 'Flat Fee (non-Prorated)'
		) {
			this.invoiceLineItems = this.convertTLONamesToInvoiceLineItems(entity);
		} else if (entity?.sloName && entity?.pricePlanName && !this.isNbiotSloName()) {
			this.invoiceLineItems =
				entity.sloName?.name === entity.pricePlanName
					? [`${entity.pricePlanName}`]
					: [`${entity.sloName?.name} - ${entity.pricePlanName}`];
		} else {
			this.invoiceLineItems = [];
		}
		this.entity = entity;
		this.entity.displayOnInvoice = this.verifyPayloadSloType();
		this.checkValidate();
	}
	public checkValidate() {
		this.$refs?.sloPricePlanParameter?.$refs.observer?.validate().then((valid) => {
			this.$refs?.sloPricePlanConfigurationForm?.$refs.observer
				?.validate()
				.then((validConfiguration) => {
					this.$emit('nextStepValidationChange', valid && validConfiguration);
				});
		});
	}
	public convertTLONamesToInvoiceLineItems(pricePlan) {
		const tloList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO);
		return (
			tloList.map((el) => {
				return `${el.name} - ${pricePlan.pricePlanName}`;
			}) ?? []
		);
	}
	public handleEntityUpdatedConfiguration(entity): void {
		if (entity.mrc === '') {
			this.$refs?.sloPricePlanParameter?.simpleDeleter('taxCategory');
		}
		this.mrcValue = entity.mrc;
		this.entityPricingConfiguration = entity;
	}

	public handleResetEntityDelta(): void {
		this.payload = cloneDeep({});
		this.entity = cloneDeep({});
		this.mrcValue = '';
		this.entityPricingConfiguration = cloneDeep({});
		this.checkValidate();
	}
	public async getPricePlansBySlo() {
		const id = this.getCustomSelectedSloId(this.selectedSloName?.id);
		if (this.getCurrentPartner && id) {
			try {
				// Get existing PPs based on SLO
				let { data: entity } = await RepositoryFactory.get('repoSloPricePlan').getPricesBySlo(
					this.getCurrentPartner.id,
					this.selectedSloName.id
				);

				const existingNonEditedPPs = await this.getNonEditedPricePlansBySlo();

				this.pricePlansModify = [...entity, ...existingNonEditedPPs];
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		}
	}

	public async getNonEditedPricePlansBySlo() {
		// Get all price plans
		const { data: allPricePlans } = await RepositoryFactory.get(
			'repoPricePlanList'
		).getTloPricePlan(this.getCurrentPartner.id);

		// Gather new SLO Associations and check which of them is the currently selected
		const newSloAssociations = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) ?? [];
		const sloAssociation = newSloAssociations.filter(
			(item) => item.slo === this.selectedSloName?.name
		);

		// Gather existing PPs that weren't edited and contain the TLO associated with the new currently selected SLO
		return allPricePlans?.filter(
			(prop) =>
				!!prop.tloOffers?.find((tlo) =>
					sloAssociation?.find((association) => association?.parentProductOfferingId === tlo?.id)
				)
		);
	}

	public async getSloNames() {
		if (this.getCurrentPartner) {
			try {
				const { data: entity, headers: header } = await RepositoryFactory.get(
					'repoSloPricePlan'
				).getSloNames(this.getCurrentPartner?.id, this.limit, this.offset);

				this.totalItemsCount = Number(header['x-total-count']);

				let newModifyValues =
					entity?.map((el) => ({
						id: el?.id,
						name: el?.name,
					})) || [];

				const deletedSloIds = this.getChangeSetPayloadsByAction('DELETE_SLO_RELATION')?.map(
					(slo) => slo?.childProductOfferingId
				);

				newModifyValues = newModifyValues?.filter((slo) => !deletedSloIds?.includes(slo.id));

				this.allSloNames = [...this.allSloNames, ...entity];
				this.sloNamesModify = [...this.sloNamesModify, ...newModifyValues];
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		}
	}
	public getDisplayOnInvoiceValue(field, value): any {
		if (value) {
			RepositoryFactory.get('repoSloPricePlan')
				.getDisplayOnInvoiceAndProRate(value, field)
				.then(({ data }) => {
					if (data?.length) {
						data[0]?.name === 'Y'
							? (this.displayOnInvoiceValue = true)
							: (this.displayOnInvoiceValue = this.verifyPayloadSloType());
					} else {
						this.displayOnInvoiceValue = this.verifyPayloadSloType();
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		} else {
			this.displayOnInvoiceValue = this.verifyPayloadSloType();
		}
	}
	public verifyPayloadSloType() {
		return this.displayInvoiceSloTypes.includes(this.entity?.sloPricingType?.id);
	}
	public getProRateValue(field, value): any {
		if (value) {
			RepositoryFactory.get('repoSloPricePlan')
				.getDisplayOnInvoiceAndProRate(value, field)
				.then(({ data }) => {
					if (data?.length) {
						data[0]?.name === 'Y' ? (this.proRateValue = true) : (this.proRateValue = false);
					} else {
						this.deleteProRateValue = true;
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		} else {
			this.proRateValue = false;
		}
	}
	public prepareEntityFormPayload(): any {
		if (this.entity && isEmpty(this.entity?.mrc)) this.entity.mrc = 0;
		let entityFormCombinedPayload =
			this.actionOverride === 'create'
				? {
						...this.entity,
						...this.entityPricingConfiguration,
				  }
				: this.payload;

		let result = {};
		if (isEmpty(entityFormCombinedPayload)) {
			return result;
		}
		if (!isEmpty(this.sloPricingInputEntity)) {
			result = {
				...this.sloPricingInputEntity,
				...entityFormCombinedPayload,
			};
		} else {
			result = {
				...entityFormCombinedPayload,
			};
		}
		const id = this.sloPricingInputEntity?.id ? this.sloPricingInputEntity.id : null;

		if (this.isNbiotSloName()) {
			result['displayOnInvoice'] = null;
		} else {
			result['displayOnInvoice'] = this.verifyPayloadSloType();
		}

		result['prorateMRC'] = this.proRateValue;

		if (!result.hasOwnProperty('taxCategory')) {
			result.taxCategory = '';
		}
		if (!result.hasOwnProperty('pricePlanCategory')) {
			result.pricePlanCategory = '';
		}

		return {
			action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
			payload: {
				id: id,
				...{
					...result,
					invoiceLineItem: this.invoiceLineItems,
					action: WIZARD_PAYLOAD_ACTION.ADD,
				},
			},
		};
	}

	public async fetchGlAccountInfo() {
		this.glAccountInfo = [];
		let partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
		if (this.getCurrentPartner) partnerInfo = this.getCurrentPartner;
		if (this.entity && this.entity['sloName']?.id) {
			const { data: glAccountInfo } = await RepositoryFactory.get(
				'repoSloPricePlan'
			).getGlAccountByTemplateIdAndCategory(
				this.entity['sloName']?.id,
				partnerInfo.partnerCategory.id
			);
			this.glAccountInfo = glAccountInfo;
		}
	}
	public setGlAccountInfo(isEmpty = true) {
		let account = '';
		let desc = '';
		if (isEmpty) {
			const sloType = this.slosTypes?.find(
				(slo) => slo.name === this.entity['sloPricingType']?.name
			);
			if (sloType) {
				const ppaId = sloType.ppaID;
				const glInfo = this.glAccountInfo?.filter((info) => info.ppaId == ppaId);
				if (glInfo.length) {
					account = glInfo[0].glAccountId;
					desc = glInfo[0].lineText;
				}
			}
		}
		this.$refs.sloPricePlanParameter?.simpleSetter('glAccount', account);
		this.$refs.sloPricePlanParameter?.simpleSetter('glAccountDesc', desc);
	}
}
</script>

<style scoped></style>
