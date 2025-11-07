<template>
	<div class="change-request-ir-price-form-component">
		<tmo-price-type-wrapper
			:show-chip="false"
			:show-delete-action="!isModifyPricePlan && isDelete"
			:tab-restriction="tabRestriction"
			@delete="onDelete"
		></tmo-price-type-wrapper>
		<entity-data-table
			entity-headers-name="headersChangeRequestInternationalPricePlan"
			:entities="entityList"
			:search="search"
			:loading="loading"
			:item-no-delete="active"
			:item-no-edit="active"
			:edit-permission-key="PRICE_MODIFY"
			:delete-permission-key="PRICE_DELETE"
			:hide-modify-actions="disabledByDataOnly"
			:tab-restriction="tabRestriction"
			show-header
			hide-refresh-button
			@entityDataTableOptionsChange="handleDataTableOptionsChange($event)"
			@initEditingOfEntity="handleOpenDialog"
			@initRemovalOfEntity="handleInitRemovalOfEntity($event)"
			@searchInput="handleSearchInput"
		>
			<template v-slot:headerTopAppend>
				<v-row v-if="showIrg" class="ml-3" align="center">
					<entity-form-field
						input-class="tmo-generic-price-component__radio"
						filled
						rounded
						dense
						:value="intlPricePlanIrgDefault"
						:form-field="{
							value: 'configureIrgDefault',
							text: 'Configure as IRG Default',
							type: 'switch-input',
						}"
						:disabled="active"
						@change="handleChangeIrg($event)"
					/>
					<entity-form-field-hint
						class="pb-1"
						:formField="{
							tooltipMessageCode: 'formChangeRequestIntlRoamingPPConfiguration.irgDefault',
						}"
					>
					</entity-form-field-hint>
				</v-row>
			</template>
			<template v-slot:tableHeader v-if="!active && !isMidCycle && !disabledByDataOnly">
				<div v-for="(actionName, index) in Object.keys(tableActionsConfig)" :key="index">
					<v-btn
						text
						outlined
						color="primary"
						icon-size="16"
						class="mr-2"
						@click="handleTableAction(tableActionsConfig[actionName].action)"
					>
						{{ tableActionsConfig[actionName].label }}
					</v-btn>
				</div>
			</template>
		</entity-data-table>
		<entity-dialog
			v-model="showPopup"
			:title="dialogTitle"
			confirmation-dialog
			@close="closeDialog"
		>
			<entity-form
				ref="formChangeRequestIntlRoamingPPConfiguration"
				details-fields-name="formChangeRequestIntlRoamingPPConfiguration"
				:action-override="actionOverride"
				:input-entity="inputEntity"
				actions-no-disable
				:reference-query-filters="computedReferenceQueryFilter"
				:default-values="computedDefaultValues"
				:default-values-locked="false"
				:dynamic-disabled-config="dynamicDisableConfig"
				@entityCreationDelegate="handleEntityCreationDelegate"
				@entitySavingDelegate="handleEntityCreationDelegate"
				@actionDiscardCreateEditEntity="closeDialog"
			/>
		</entity-dialog>
		<entity-dialog
			v-model="showStandardRatePopup"
			:title="dialogTitle"
			confirmation-dialog
			@close="closeDialog"
		>
			<entity-form
				ref="formChangeRequestIntlRoamingPPStandardRateConfiguration"
				details-fields-name="formChangeRequestIntlRoamingPPStandardRateConfiguration"
				:action-override="actionOverride"
				:input-entity="inputEntity"
				actions-no-disable
				:reference-query-filters="computedReferenceQueryFilter"
				:default-values="computedDefaultValues"
				:default-values-locked="false"
				@entityCreationDelegate="handleSetStandardRates(tableActionType, $event)"
				@entitySavingDelegate="handleSetStandardRates(tableActionType, $event)"
				@actionDiscardCreateEditEntity="closeDialog"
			>
				<template v-slot:custom.confirmationMessage>
					<p
						class="tmo-typography-18px-medium"
						v-if="
							['setStandardMVNOrates', 'setStandardM2Mrates', 'setStandardPartnerRates'].includes(
								tableActionType
							)
						"
					>
						{{ confirmationStandardRatesMessage }}
					</p>
				</template>
			</entity-form>
		</entity-dialog>

		<tmo-entity-simple-dialog
			button-name="continue"
			:show-dialog="confirmationCopyDialogVisible"
			:message="$t('app.label.tmo.COPY_FIRST_ROW_COUNTRY')"
			button-type="primary"
			@onOk="handleCopyRates()"
			@onCancel="confirmationCopyDialogVisible = false"
		/>
		<tmo-entity-simple-dialog
			button-name="continue"
			:show-dialog="confirmationClearDialogVisible"
			:message="
				isClearAll
					? $t('app.label.tmo.CLEAR_ALL_RATES')
					: $t('app.label.tmo.CLEAR_RATES', { country: deletedCountry?.countryName })
			"
			button-type="primary"
			@onOk="handleClearRates()"
			@onCancel="cancel()"
		/>
	</div>
</template>

<script lang="ts">
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog.vue';
import { EventBus } from '@/plugins/event-bus';
import { Component, Emit, Prop, Vue } from 'vue-property-decorator';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { cloneDeep, isEmpty, isNil, omitBy } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	CHARGE_UOM_DEFAULT_VALUE,
	REFERENCE_QUERY_VALUE,
} from '@/utils/mixins/enums/tmo/intl-roaming-constants';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { PRICE_PLAN_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { InternationalRoamingTypeModel } from '@/models/InternationalRoamingTypeModel';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint.vue';
import { SimpleObject } from '@/models/SimpleObject.model';
import {
	getMappingEventPayloadKey,
	getMappingEventStandardRateKey,
} from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/international-roaming/InternationalRoamingUtility';
import {
	STANDARD_RATE_TABLE_CONFIG,
	INTL_STANDARD_RATES_TEMPLATE,
	STANDARD_RATE_ACTIONS,
	PRICING_TYPE_NAMES,
} from '@/utils/mixins/enums/tmo/standard-rates-constants';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import { getFirstElementFromSortedEntityList } from '@/utils/helpers/compare.helper';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { namespace } from 'vuex-class';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const config = namespace('config');

@Component({
	components: {
		EntityForm,
		EntityDialog,
		EntityDataTable,
		EntityFormFieldHint,
		TmoPriceTypeWrapper,
		TmoEntitySimpleDialog,
		EntityFormField,
	},
})
export default class IntlRoamingPriceFormCreateModeComponent extends Vue {
	public showPopup = false;
	public showStandardRatePopup = false;
	public confirmationCopyDialogVisible = false;
	public confirmationClearDialogVisible = false;
	public confirmationDialogMessage: any = '';
	public loading = false;
	public defaultCountries: Array<InternationalRoamingTypeModel> = [];
	public customDefaultCountries: Array<InternationalRoamingTypeModel> = [];
	public dialogTitle: any = '';
	public search: string | null = null;
	public entity: InternationalRoamingTypeModel | null | undefined = null;
	public PRICE_MODIFY = PERMISSION_KEYS_ENUM.PRICE_MODIFY;
	public PRICE_DELETE = PERMISSION_KEYS_ENUM.PRICE_DELETE;
	public tableActionsConfig = STANDARD_RATE_TABLE_CONFIG;
	public tableActionType = '';
	public confirmationStandardRatesMessage: any = null;
	public isClearAll = true;
	public deletedCountry: any = null;

	private entityDataTableOptions: any = null;
	private triggerComputed = 0;

	@Prop() readonly intlEventType!: string;
	@Prop() readonly active!: boolean;
	@Prop() readonly modifiedEntityList!: Array<InternationalRoamingTypeModel>;
	@Prop({ default: false }) readonly isMidCycle!: boolean;
	@Prop({ default: false }) readonly isConfigureIrgDefault!: boolean;
	@Prop() public readonly tabRestriction!: string;

	@pricing.Getter
	public getPricePlanId!: any;

	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@config.Getter
	public getSystemInfo!: any;

	@Emit('updateIntlRoamingPP')
	public updateIntlRoamingPP(entity: any) {
		return entity;
	}

	@Emit('updateConfigureIrg')
	public updateConfigureIrg(irgValue: boolean) {
		return irgValue;
	}

	get isDelete(): boolean {
		return !!this.pricePlan[this.getMappingEventKey];
	}

	get disabledByDataOnly() {
		return this.pricePlan?.configureDataOnly && this.intlEventType !== 'DATA';
	}

	get computedDefaultValues(): { chargeUOM: SimpleObject } {
		return CHARGE_UOM_DEFAULT_VALUE[this.intlEventType];
	}
	get computedReferenceQueryFilter(): { chargeUOM: string; costingRule: string } {
		const intlEventTypeId = REFERENCE_QUERY_VALUE[this.intlEventType];

		return {
			chargeUOM: `EVENT==${this.intlEventType}`,
			costingRule: `RATING_TARIFF_ID==${intlEventTypeId}`,
		};
	}

	get entityList(): Array<InternationalRoamingTypeModel> {
		if (this.isModifyPricePlan) {
			return [...this.modifiedEntityList];
		} else {
			return mergeBriefObjectsArrayToObjectsArray(
				this.upsertRoamingCountriesByType,
				this.customDefaultCountries,
				'countryName'
			);
		}
	}

	get showIrg() {
		return this.getSystemInfo?.irgEnabled === 'true';
	}

	get inputEntity(): InternationalRoamingTypeModel {
		return this.entity as InternationalRoamingTypeModel;
	}

	get actionOverride(): string {
		return this.entity?.charge ? PRICE_PLAN_FORM_STATE.EDIT : PRICE_PLAN_FORM_STATE.CREATE;
	}

	get pricePlan(): any {
		this.triggerComputed;
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			) ?? cloneDeep({})
		);
	}

	get intlPricePlanIrgDefault(): any {
		return this.isModifyPricePlan
			? this.isConfigureIrgDefault
			: this.pricePlan[this.getMappingEventKey]?.configureIrgDefault;
	}

	get upsertRoamingCountriesByType(): Array<InternationalRoamingTypeModel> {
		return !isEmpty(this.pricePlan) ? this.pricePlan[this.getMappingEventKey]?.countries : [];
	}
	get getMappingEventKey(): string {
		return getMappingEventPayloadKey(this.intlEventType);
	}

	get getMappingEventStandardKey(): string {
		return getMappingEventStandardRateKey(this.intlEventType);
	}

	get dynamicDisableConfig() {
		return {
			costingRule: () => !this.inputEntity?.hideDeleteBtn,
		};
	}

	created() {
		if (!this.isModifyPricePlan) {
			this.fetchDefaultCountries();
		}
	}

	public handleOpenDialog(entity: InternationalRoamingTypeModel): void {
		this.entity = cloneDeep({ ...entity });
		this.dialogTitle = this.entity?.countryName ?? '';
		this.showPopup = true;
	}

	public closeDialog(): void {
		this.entity = null;
		this.dialogTitle = '';
		this.showPopup = false;
		this.showStandardRatePopup = false;
	}

	public handleSearchInput(searchString: string): void {
		this.search = searchString;
	}

	public fetchDefaultCountries(): void {
		this.loading = true;
		RepositoryFactory.get('repoIntlCountriesDefault')
			.getAll()
			.then(({ data: countries }) => {
				this.defaultCountries = countries.map((el) => {
					return {
						countryName: el.name,
						startDtm: null,
						charge: null,
						chargeUOM: null,
						costingRule: null,
					};
				});
				this.defaultCountries.sort((a, b) => {
					if (a.countryName < b.countryName) return -1;
					if (a.countryName > b.countryName) return 1;
					return 0;
				});
				this.customDefaultCountries = this.defaultCountries.filter((country) => {
					return country['countryName'] === 'Canada' || country['countryName'] === 'Mexico';
				});
				this.defaultCountries = this.defaultCountries.filter((country) => {
					return country['countryName'] !== 'Canada' && country['countryName'] !== 'Mexico';
				});
				this.customDefaultCountries = this.customDefaultCountries.concat(this.defaultCountries);
			})
			.finally(() => (this.loading = false));
	}

	async handleEntityCreationDelegate(formEntity: InternationalRoamingTypeModel): Promise<void> {
		const selectedItem = this.getPricePlanSelectedItem(
			getMappingEventPayloadKey(this.intlEventType)
		);
		if (selectedItem && selectedItem?.validFrom) formEntity.startDtm = selectedItem?.validFrom;
		const entity = cloneDeep({
			...formEntity,
			chargeUOM: CHARGE_UOM_DEFAULT_VALUE[this.intlEventType],
			countryName: this.inputEntity.countryName,
		});

		if (this.isModifyPricePlan) {
			this.updateIntlRoamingPP(entity);
			this.closeDialog();
			return;
		}
		await this.saveRoamingPricingData(entity);
	}
	async saveRoamingPricingData(entity: InternationalRoamingTypeModel): Promise<void> {
		if (isEmpty(this.pricePlan)) {
			const payload = {
				id: this.getPricePlanId,
				[this.getMappingEventKey]: {
					countries: [{ ...entity }],
				},
			};
			payload[this.getMappingEventKey].countries = payload[
				this.getMappingEventKey
			]?.countries?.filter((x) => x.costingRule);
			const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
			this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => this.closeDialog());
			return;
		}

		const payload = cloneDeep({ ...this.pricePlan }) ?? {};

		if (this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT) {
			await this.updateChangeSet(payload, {
				[this.getMappingEventKey]: {
					countries: payload[this.getMappingEventKey]?.countries.map((el) => {
						if (el.countryName === entity.countryName) {
							return {
								...entity,
							};
						}
						return el;
					}),
				},
			});
		} else {
			const updatedNewEntity = { ...entity };
			const countries = payload[this.getMappingEventKey]?.countries
				? [...payload[this.getMappingEventKey].countries, { ...omitBy(updatedNewEntity, isNil) }]
				: [{ ...omitBy(updatedNewEntity, isNil) }];
			const updatedEntity = {
				[this.getMappingEventKey]: { countries },
			};
			await this.updateChangeSet(payload, updatedEntity);
		}

		return;
	}

	async updateChangeSet(crPayload, entity): Promise<void> {
		const payload = { ...crPayload, ...entity };

		if (payload[this.getMappingEventKey]?.countries) {
			payload[this.getMappingEventKey].countries = payload[
				this.getMappingEventKey
			]?.countries?.filter((x) => x.costingRule);
		}

		if (payload[this.getMappingEventKey]) {
			payload[this.getMappingEventKey] = {
				...payload[this.getMappingEventKey],
				configureIrgDefault: this.intlPricePlanIrgDefault,
			};
		}

		const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
		await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
		this.closeDialog();
	}

	async onDelete(): Promise<void> {
		if (this.pricePlan[this.getMappingEventKey]) {
			delete this.pricePlan[this.getMappingEventKey];
			await this.updateChangeSet(this.pricePlan, null);
		}
	}

	public async handleTableAction(action: string) {
		switch (action) {
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.MVNO].action:
				this.dialogTitle = this.$t('app.label.tmo.SET_STANDARD_MVNO_RATES');
				this.confirmationStandardRatesMessage = this.$t(
					'app.label.tmo.SET_STANDARD_RATES_MVNO_WARNING',
					{ pricingType: PRICING_TYPE_NAMES[`INTL_${this.intlEventType}`] }
				);
				this.tableActionType = action;
				this.showStandardRatePopup = true;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.M2M].action:
				this.dialogTitle = this.$t('app.label.tmo.SET_STANDARD_M2M_RATES');
				this.confirmationStandardRatesMessage = this.$t(
					'app.label.tmo.SET_STANDARD_RATES_M2M_WARNING',
					{ pricingType: PRICING_TYPE_NAMES[`INTL_${this.intlEventType}`] }
				);
				this.tableActionType = action;
				this.showStandardRatePopup = true;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.PARTNER].action:
				if (this.getCurrentPartner?.partnerINTLTemplateAvailable) {
					this.dialogTitle = this.$t('app.label.tmo.SET_PARTNER_STANDARD_RATES');
					this.confirmationStandardRatesMessage = this.$t(
						'app.label.tmo.SET_STANDARD_RATES_PARTNER_WARNING',
						{
							lastModifiedDate:
								moment
									.utc(await this.getModifiedDate(this.getCurrentPartner.standardINTLTemplate))
									.format(Formatters.DATE_FORMAT_VIEWONLY) ?? 'not defined',
						}
					);
					this.tableActionType = action;
					this.showStandardRatePopup = true;
				} else {
					EventBus.$emit('global-error', this.$t('app.label.tmo.NO_PARTNER_STANDARD_RATES'));
					return;
				}
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.COPY].action:
				this.tableActionType = action;
				this.confirmationCopyDialogVisible = true;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.CLEAR].action:
				this.tableActionType = action;
				this.confirmationClearDialogVisible = true;
				break;
		}
	}

	public async getModifiedDate(templateId) {
		this.loading = true;
		let date = null;
		await RepositoryFactory.get('repoStandardRates')
			.getModifiedDate(templateId)
			.then(({ data }) => {
				date = data;
				return date;
			})
			.catch((e) => {
				console.log('error', e);
			})
			.finally(() => {
				this.loading = false;
			});
		return date;
	}

	public async handleChangeIrg(value): Promise<void> {
		if (this.isModifyPricePlan) {
			this.updateConfigureIrg(value);
		} else {
			const intlData = this.pricePlan['irpData'];
			const intlVoice = this.pricePlan['irpVoice'];
			const intlSms = this.pricePlan['irpSms'];
			const payload =
				cloneDeep({
					...this.pricePlan,
					irpData: { ...intlData, configureIrgDefault: value, isAssociateIrg: value || null },
					irpVoice: { ...intlVoice, configureIrgDefault: value, isAssociateIrg: value || null },
					irpSms: { ...intlSms, configureIrgDefault: value, isAssociateIrg: value || null },
				}) ?? {};

			const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };

			await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
		}
	}

	public async handleCopyRates(): Promise<void> {
		this.confirmationCopyDialogVisible = false;

		this.confirmationDialogMessage = this.$t('app.label.tmo.COPY_FIRST_ROW_COUNTRY');
		const firstCountry = getFirstElementFromSortedEntityList(
			this.entityDataTableOptions?.sortBy[0],
			this.entityDataTableOptions?.sortDesc[0],
			this.entityList
		);
		const countries = this.entityList.map((country) => {
			return { ...firstCountry, countryName: country.countryName };
		});
		if (this.isModifyPricePlan) {
			this.updateIntlRoamingPP(countries);
			return;
		}
		if (isEmpty(this.pricePlan)) {
			const payload = {
				id: this.getPricePlanId,
				[this.getMappingEventKey]: {
					countries,
				},
			};
			const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
			this.$store.dispatch('changeRequest/addToChangeSet', action);
			return;
		}

		const payload = cloneDeep({ ...this.pricePlan }) ?? {};

		await this.updateChangeSet(payload, {
			[this.getMappingEventKey]: {
				countries,
			},
		});
		return;
	}

	public async handleClearRates(): Promise<void> {
		this.confirmationClearDialogVisible = false;
		if (!this.isClearAll) {
			this.clearCurrentRates(this.deletedCountry);
			return;
		}
		const countries = this.entityList
			.map((country) => {
				return country.charge
					? {
							countryName: country.countryName,
							startDtm: null,
							charge: null,
							chargeUOM: null,
							costingRule: null,
					  }
					: {};
			})
			.filter((value) => Object.keys(value).length !== 0);

		if (this.isModifyPricePlan) {
			this.updateIntlRoamingPP(countries);
			return;
		}
		this.$store.dispatch('changeRequest/deletePricePlanType', {
			type: this.getMappingEventKey,
			id: this.getPricePlanId,
		});
		this.triggerComputed++;
		return;
	}

	public handleSetStandardRates(actionType: string, entity) {
		this.showStandardRatePopup = false;
		this.loading = true;
		let templateId;
		switch (actionType) {
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.MVNO].action:
				templateId = INTL_STANDARD_RATES_TEMPLATE.MVNO;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.M2M].action:
				templateId = INTL_STANDARD_RATES_TEMPLATE.M2M;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.PARTNER].action:
				templateId = this.getCurrentPartner.standardINTLTemplate;
				break;
		}
		const selectedItem = this.getPricePlanSelectedItem(
			getMappingEventPayloadKey(this.intlEventType)
		);
		if (selectedItem && selectedItem?.validFrom) entity.startDtm = selectedItem?.validFrom;
		RepositoryFactory.get('repoStandardRates')
			.getStandardRateFromTemplate(templateId)
			.then(({ data }) => {
				const countries = this.entityList
					.map((country) => {
						const standardCountryRate = data.find(
							(countryRate) => countryRate.countryName === country.countryName
						);
						if (standardCountryRate?.hasOwnProperty(this.getMappingEventStandardKey)) {
							return {
								...country,
								...entity,
								chargeUOM: CHARGE_UOM_DEFAULT_VALUE[this.intlEventType],
								charge: standardCountryRate[this.getMappingEventStandardKey],
							};
						}
						if (country.charge) {
							return {
								countryName: country.countryName,
								startDtm: null,
								charge: null,
								chargeUOM: null,
								costingRule: null,
							};
						}
						return {};
					})
					.filter((value) => Object.keys(value).length !== 0);

				if (this.isModifyPricePlan) {
					this.updateIntlRoamingPP(countries);
					return;
				}
				if (isEmpty(this.pricePlan)) {
					const payload = {
						id: this.getPricePlanId,
						[this.getMappingEventKey]: {
							countries,
						},
					};
					const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
					this.$store.dispatch('changeRequest/addToChangeSet', action);
				}

				const payload = cloneDeep({ ...this.pricePlan }) ?? {};

				const updatedEntity = {
					[this.getMappingEventKey]: {
						countries,
					},
				};
				this.updateChangeSet(payload, updatedEntity);
			})
			.finally(() => (this.loading = false));
	}

	public handleDataTableOptionsChange(entityDataTableOptions) {
		this.entityDataTableOptions = entityDataTableOptions;
	}

	public handleInitRemovalOfEntity(entity) {
		entity.costingRule = entity?.costingRule?.id == 0 ? null : entity?.costingRule;
		if (!isEmpty(entity?.costingRule)) {
			this.deletedCountry = entity;
			this.isClearAll = false;
			this.confirmationClearDialogVisible = true;
		}
	}

	public clearCurrentRates(entity) {
		this.isClearAll = true;
		entity.costingRule = null;
		if (this.isModifyPricePlan) {
			this.updateIntlRoamingPP(entity);
			return;
		} else {
			const payload = cloneDeep({ ...this.pricePlan }) ?? {};
			payload[this.getMappingEventKey]?.countries?.map((x) => {
				if (x.countryName === entity.countryName) x.costingRule = null;
			});
			this.updateChangeSet(payload, null);
		}
	}

	cancel() {
		this.confirmationClearDialogVisible = false;
		this.isClearAll = true;
	}
}
</script>
