<template>
	<div class="d-flex flex-column">
		<entity-data-table
			entity-headers-name="headersIldVoicePricePlan"
			:search="search"
			:loading="loading"
			:entities="entityList"
			:item-no-edit="active"
			:tab-restriction="TAB_RESTRICTION_ILD_VOICE"
			:item-no-delete="active"
			:edit-permission-key="PRICE_MODIFY"
			:delete-permission-key="PRICE_DELETE"
			:hide-modify-actions="disabledByDataOnly"
			hide-refresh-button
			@entityDataTableOptionsChange="handleDataTableOptionsChange($event)"
			@initEditingOfEntity="handleOpenDialog($event)"
			@initRemovalOfEntity="handleInitRemovalOfEntity($event)"
			@searchInput="search = $event"
		>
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
			v-if="showPopup"
			v-model="showPopup"
			:title="computedCustomTitle"
			@close="showPopup = false"
		>
			<entity-form
				ref="form"
				details-fields-name="formIldVoiceCreateForm"
				:input-entity="inputEntity"
				:action-override="actionOverride"
				:createButtonName="$t('app.label.APPLY')"
				:tab-restriction="TAB_RESTRICTION_ILD_VOICE"
				:default-values="defaultValuesIldVoiceForm"
				:dynamic-disabled-config="dynamicDisableConfig"
				@entityCreationDelegate="createIldVoiceRate"
				@entitySavingDelegate="createIldVoiceRate"
				@actionDiscardCreateEditEntity="closeStandardPopUp"
				@entity-updated-field="handleFieldEntityUpdated"
			/>
		</entity-dialog>
		<entity-dialog
			v-model="showStandardRatePopup"
			:title="dialogTitle"
			confirmation-dialog
			@close="closeDialog"
		>
			<entity-form
				ref="formChangeRequestIldVoiceStandardRateConfiguration"
				details-fields-name="formChangeRequestIldVoiceStandardRateConfiguration"
				:tab-restriction="TAB_RESTRICTION_ILD_VOICE"
				:action-override="actionOverride"
				:createButtonName="$t('app.label.APPLY')"
				:input-entity="inputEntity"
				actions-no-disable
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
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { Component, Emit, Prop, Vue } from 'vue-property-decorator';
import { cloneDeep, isEmpty, isNil, omitBy } from 'lodash-es';
import { v4 as uuid } from 'uuid';
import moment from 'moment';
import { EventBus } from '@/plugins/event-bus';
import Formatters from '@/utils/Formatters';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions.js';
import { PRICE_PLAN_TYPE, PRICE_PLAN_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import {
	STANDARD_RATE_TABLE_CONFIG,
	ILD_STANDARD_RATES_TEMPLATE,
	STANDARD_RATE_ACTIONS,
	ILD_EVENT_CLASSES,
	PRICING_TYPE_NAMES,
} from '@/utils/mixins/enums/tmo/standard-rates-constants';
import { getFirstElementFromSortedEntityList } from '@/utils/helpers/compare.helper';
import { IldVoiceDetails } from '@/models/IldVoiceDetails.model';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

import { namespace } from 'vuex-class';

const changeRequest = namespace('changeRequest');
const pricing = namespace('pricing');
const pricePlans = namespace('pricePlans');

@Component({
	components: {
		EntityDataTable,
		EntityForm,
		EntityDialog,
		TmoPriceTypeWrapper,
		TmoEntitySimpleDialog,
	},
})
export default class IldVoicePriceFormCreateModeComponent extends Vue {
	public defaultCountries: Array<IldVoiceDetails> = [];
	public customDefaultCountries: Array<IldVoiceDetails> = [];
	public loading = false;
	public showPopup = false;
	public search: string | null = null;
	public entity: any = {};
	public inputEntity: IldVoiceDetails | null | undefined = null;
	public currentCountry: any = {};
	public PRICE_MODIFY = PERMISSION_KEYS_ENUM.PRICE_MODIFY;
	public PRICE_DELETE = PERMISSION_KEYS_ENUM.PRICE_DELETE;
	public tableActionsConfig = STANDARD_RATE_TABLE_CONFIG;
	public tableActionType = '';
	public showStandardRatePopup = false;
	public confirmationCopyDialogVisible = false;
	public confirmationClearDialogVisible = false;
	public dialogTitle: any = '';
	public confirmationDialogMessage: any = '';
	public confirmationStandardRatesMessage: any = null;
	public isClearAll = true;
	public deletedCountry: any = null;
	public TAB_RESTRICTION_ILD_VOICE: string = TAB_RESTRICTION_KEYS.ILD_VOICE;
	private entityDataTableOptions: any = null;
	private triggerComputed = 0;

	@Prop() readonly active!: boolean;
	@Prop() readonly modifiedEntityList!: Array<IldVoiceDetails>;
	@Prop({ default: false }) readonly isMidCycle!: boolean;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@pricing.Getter
	public getPricePlanId!: string;

	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;

	@pricePlans.Getter
	public getIsConfigureDataOnly!: boolean;

	@Emit('updateIldPricePlan')
	public updateIldPricePlan(entity: any) {
		return entity;
	}

	get entityList(): any {
		if (this.isModifyPricePlan) {
			return [...this.modifiedEntityList];
		} else {
			return mergeBriefObjectsArrayToObjectsArray(
				this.upsertILDVoiceCountries,
				this.customDefaultCountries,
				'countryName'
			);
		}
	}
	get upsertILDVoiceCountries(): Array<IldVoiceDetails> {
		const countries: IldVoiceDetails[] =
			this.pricePlan?.[PRICE_PLAN_TYPE.ILD_VOICE]?.countries ?? [];

		// In submit case BE deletes countryName and fakeId props from objects and we have to check countries and add these properties
		// countryName - for correct merging with new items in 'get entityList' getter
		// fakeId - for correct mode for these existing counties, to show that it is not new item in 'get actionOverride' getter
		return countries.map((country) => {
			let updatedCountry = { ...country };

			if (isEmpty(updatedCountry.countryName)) {
				updatedCountry = { ...updatedCountry, countryName: updatedCountry.costBand?.name };
			}

			if (isEmpty(updatedCountry.fakeId)) {
				updatedCountry = {
					...updatedCountry,
					fakeId: updatedCountry.fakeId ?? updatedCountry.id ?? uuid(),
				};
			}

			return updatedCountry;
		});
	}

	get disabledByDataOnly() {
		return this.pricePlan?.configureDataOnly || this.getIsConfigureDataOnly;
	}

	get actionOverride(): string {
		return this.inputEntity?.fakeId ? PRICE_PLAN_FORM_STATE.EDIT : PRICE_PLAN_FORM_STATE.CREATE;
	}

	get computedCustomTitle(): string {
		return this.currentCountry?.name;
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

	get defaultValuesIldVoiceForm(): any {
		const currentPricePlan = this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ILD_VOICE);
		return !isEmpty(currentPricePlan)
			? {
					startDate: currentPricePlan?.validFrom,
			  }
			: {};
	}

	get dynamicDisableConfig() {
		return {
			costingRuleName: () => !this.inputEntity?.hideDeleteBtn,
		};
	}

	created() {
		if (!this.isModifyPricePlan) {
			this.fetchCountries();
		}
	}

	private fetchCountries(): void {
		this.loading = true;
		RepositoryFactory.get('repoIldVoiceCountries')
			.getAll()
			.then(({ data: countries }) => {
				countries.forEach((country) => {
					this.defaultCountries.push({
						costBand: country,
						countryName: country?.name,
						startDate: null,
						costingRuleName: null,
						onnetEventClassName: null,
						onnetIldTollCharge: null,
						offnetEventClassName: null,
						offnetIldTollCharge: null,
					});
				});
				this.customDefaultCountries = this.defaultCountries.filter((country) => {
					return country['countryName'] === 'Canada' || country['countryName'] === 'Mexico';
				});
				this.defaultCountries = this.defaultCountries.filter((country) => {
					return country['countryName'] !== 'Canada' && country['countryName'] !== 'Mexico';
				});
				this.customDefaultCountries = this.customDefaultCountries.concat(this.defaultCountries);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			})
			.finally(() => (this.loading = false));
	}

	public handleSearchInput(searchString: string): void {
		this.search = searchString;
	}

	public handleOpenDialog(entity): void {
		this.showPopup = true;
		this.currentCountry = entity?.costBand;
		this.inputEntity = { ...entity };
	}

	public async createIldVoiceRate(formEntity): Promise<void> {
		const selectedItem = this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ILD_VOICE);
		if (selectedItem && selectedItem?.validFrom) formEntity.startDate = selectedItem?.validFrom;
		if (this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT) {
			formEntity.id = this.inputEntity?.fakeId;
		}
		const entity = cloneDeep({
			...formEntity,
			offnetEventClassName: ILD_EVENT_CLASSES.OFFNET,
			onnetEventClassName: ILD_EVENT_CLASSES.ONNET,
			fakeId:
				this.actionOverride === PRICE_PLAN_FORM_STATE.CREATE ? uuid() : this.inputEntity?.fakeId,
			countryName: this.inputEntity?.countryName,
			costBand: this.currentCountry,
		});

		if (entity?.offnetIldTollCharge === null || entity?.offnetIldTollCharge === undefined) {
			entity.offnetEventClassName = [];
			entity.offnetEventClassValue = [];
		}

		if (entity?.onnetIldTollCharge === null || entity?.onnetIldTollCharge === undefined) {
			entity.onnetEventClassName = [];
			entity.onnetEventClassValue = [];
		}

		if (this.isModifyPricePlan) {
			this.updateIldPricePlan(entity);
			this.closeStandardPopUp();
			return;
		}
		await this.saveStandardPricingData(entity);
	}

	async saveStandardPricingData(entity): Promise<void> {
		if (isEmpty(this.pricePlan)) {
			const id = entity?.fakeId;
			const payload = {
				id: this.getPricePlanId,
				[PRICE_PLAN_TYPE.ILD_VOICE]: {
					startDate: entity?.startDate,
					countries: [{ ...entity, id }],
				},
			};
			const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
			this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => {
				this.closeStandardPopUp();
			});
			return;
		}

		const payload = cloneDeep({ ...this.pricePlan }) ?? {};

		if (entity?.id) {
			await this.updateChangeSet(payload, {
				[PRICE_PLAN_TYPE.ILD_VOICE]: {
					countries: payload[PRICE_PLAN_TYPE.ILD_VOICE]?.countries.map((el) => {
						if (el.costBand?.name === entity.costBand?.name) {
							return {
								...entity,
							};
						}
						return el;
					}),
				},
			});
			return;
		}

		const id = entity?.fakeId;
		const countries =
			payload[PRICE_PLAN_TYPE.ILD_VOICE] && payload[PRICE_PLAN_TYPE.ILD_VOICE].countries
				? [...payload[PRICE_PLAN_TYPE.ILD_VOICE].countries, { ...omitBy(entity, isNil), id }]
				: [{ ...omitBy(entity, isNil), id }];
		const updatedEntity = {
			[PRICE_PLAN_TYPE.ILD_VOICE]: { startDate: entity?.startDate, countries },
		};

		await this.updateChangeSet(payload, updatedEntity);
		return;
	}

	async updateChangeSet(crPayload, entity): Promise<void> {
		const payload = { ...crPayload, ...entity };
		payload.ildVoice.countries = payload?.ildVoice?.countries?.filter((x) => x.costingRuleName);
		const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
		await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
		this.closeStandardPopUp();
	}

	closeStandardPopUp(): void {
		this.showPopup = false;
		this.inputEntity = null;
		this.showStandardRatePopup = false;
	}

	public closeDialog(): void {
		this.entity = null;
		this.dialogTitle = '';
		this.showPopup = false;
		this.showStandardRatePopup = false;
	}

	public async handleTableAction(action: string) {
		switch (action) {
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.MVNO].action:
				this.dialogTitle = this.$t('app.label.tmo.SET_STANDARD_MVNO_RATES');
				this.confirmationStandardRatesMessage = this.$t(
					'app.label.tmo.SET_STANDARD_RATES_MVNO_WARNING',
					{ pricingType: PRICING_TYPE_NAMES['ILD_VOICE'] }
				);
				this.tableActionType = action;
				this.showStandardRatePopup = true;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.M2M].action:
				this.dialogTitle = this.$t('app.label.tmo.SET_STANDARD_M2M_RATES');
				this.confirmationStandardRatesMessage = this.$t(
					'app.label.tmo.SET_STANDARD_RATES_M2M_WARNING',
					{ pricingType: PRICING_TYPE_NAMES['ILD_VOICE'] }
				);
				this.tableActionType = action;
				this.showStandardRatePopup = true;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.PARTNER].action:
				if (this.getCurrentPartner?.partnerILDTemplateAvailable) {
					this.dialogTitle = this.$t('app.label.tmo.SET_PARTNER_STANDARD_RATES');
					this.confirmationStandardRatesMessage = this.$t(
						'app.label.tmo.SET_STANDARD_RATES_PARTNER_WARNING',
						{
							lastModifiedDate:
								moment
									.utc(await this.getModifiedDate(this.getCurrentPartner.standardILDTemplate))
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

	public handleSetStandardRates(actionType: string, entity) {
		this.showStandardRatePopup = false;
		this.loading = true;
		let templateId;
		switch (actionType) {
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.MVNO].action:
				templateId = ILD_STANDARD_RATES_TEMPLATE.MVNO;
				break;
			case STANDARD_RATE_TABLE_CONFIG[STANDARD_RATE_ACTIONS.PARTNER].action:
				templateId = this.getCurrentPartner.standardILDTemplate;
				break;
		}
		const selectedItem = this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ILD_VOICE);
		RepositoryFactory.get('repoStandardRates')
			.getStandardRateFromTemplate(templateId)
			.then(({ data }) => {
				const countries = this.entityList
					.map((country) => {
						const standardCountryRate = data.find(
							(countryRate) => countryRate.countryName === country.countryName
						);
						if (
							standardCountryRate?.hasOwnProperty('ildVoiceOnNet') ||
							standardCountryRate?.hasOwnProperty('ildVoiceOffNet')
						)
							return {
								...country,
								...entity,
								startDate: selectedItem && selectedItem?.validFrom ? selectedItem.validFrom : null,
								onnetIldTollCharge: standardCountryRate?.ildVoiceOnNet,
								offnetIldTollCharge: standardCountryRate?.ildVoiceOffNet,
								offnetEventClassName: standardCountryRate?.ildVoiceOffNet
									? ILD_EVENT_CLASSES.OFFNET
									: [],
								offnetEventClassValue: standardCountryRate?.ildVoiceOffNet
									? ILD_EVENT_CLASSES.OFFNET
									: [],
								onnetEventClassName: standardCountryRate?.ildVoiceOnNet
									? ILD_EVENT_CLASSES.ONNET
									: [],
								onnetEventClassValue: standardCountryRate?.ildVoiceOnNet
									? ILD_EVENT_CLASSES.ONNET
									: [],
							};

						if (country?.onnetIldTollCharge || country?.offnetIldTollCharge) {
							return {
								costBand: country.costBand,
								countryName: country.countryName,
								startDate: null,
								costingRuleName: null,
								onnetIldTollCharge: null,
								offnetIldTollCharge: null,
								offnetEventClassValue: null,
								onnetEventClassValue: null,
							};
						}

						return {};
					})
					.filter((value) => Object.keys(value).length !== 0);

				if (this.isModifyPricePlan) {
					this.updateIldPricePlan(countries);
					return;
				}

				if (isEmpty(this.pricePlan)) {
					const payload = {
						id: this.getPricePlanId,
						[PRICE_PLAN_TYPE.ILD_VOICE]: {
							countries,
						},
					};
					const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
					this.$store.dispatch('changeRequest/addToChangeSet', action);
				}

				const payload = cloneDeep({ ...this.pricePlan }) ?? {};

				const updatedEntity = {
					[PRICE_PLAN_TYPE.ILD_VOICE]: {
						countries,
					},
				};
				this.updateChangeSet(payload, updatedEntity);
			})
			.finally(() => (this.loading = false));
	}

	public async handleClearRates(): Promise<void> {
		this.confirmationClearDialogVisible = false;
		if (!this.isClearAll) {
			this.clearCurrentRates(this.deletedCountry);
			return;
		}
		const countries = this.entityList
			.map((country) => {
				return country.onnetIldTollCharge || country.offnetIldTollCharge
					? {
							costBand: country.costBand,
							countryName: country.countryName,
							startDate: null,
							costingRuleName: null,
							onnetIldTollCharge: null,
							offnetIldTollCharge: null,
							offnetEventClassValue: null,
							onnetEventClassValue: null,
					  }
					: {};
			})
			.filter((value) => Object.keys(value).length !== 0);
		if (this.isModifyPricePlan) {
			this.updateIldPricePlan(countries);
			return;
		}
		this.$store.dispatch('changeRequest/deletePricePlanType', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			id: this.getPricePlanId,
		});
		this.triggerComputed++;
		return;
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
			return { ...firstCountry, costBand: country.costBand, countryName: country.countryName };
		});
		if (this.isModifyPricePlan) {
			this.updateIldPricePlan(countries);
			return;
		}
		if (isEmpty(this.pricePlan)) {
			const payload = {
				id: this.getPricePlanId,
				[PRICE_PLAN_TYPE.ILD_VOICE]: {
					countries,
				},
			};
			const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
			this.$store.dispatch('changeRequest/addToChangeSet', action);
			return;
		}

		const payload = cloneDeep({ ...this.pricePlan }) ?? {};

		await this.updateChangeSet(payload, {
			[PRICE_PLAN_TYPE.ILD_VOICE]: {
				countries,
			},
		});
		return;
	}

	public handleDataTableOptionsChange(entityDataTableOptions) {
		this.entityDataTableOptions = entityDataTableOptions;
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

	public handleFieldEntityUpdated({ formFieldValue, entity }) {
		if (formFieldValue === 'costingRuleName') {
			const onNetValidation = entity?.costingRuleName
				? 'required|min_value:0|maxIntegerDigits:2|decimal:9'
				: 'min_value:0|maxIntegerDigits:2|decimal:9';
			this.$refs.form.editFieldConfiguration('onnetIldTollCharge', 'vee', onNetValidation, false);

			const offNetValidation = entity?.costingRuleName
				? 'required|min_value:0|maxIntegerDigits:2|decimal:9'
				: 'min_value:0|maxIntegerDigits:2|decimal:9';
			this.$refs.form.editFieldConfiguration('offnetIldTollCharge', 'vee', offNetValidation, false);
		}
	}

	public handleInitRemovalOfEntity(entity) {
		if (!isEmpty(entity?.costingRuleName)) {
			this.deletedCountry = entity;
			this.isClearAll = false;
			this.confirmationClearDialogVisible = true;
		}
	}
	public clearCurrentRates(entity) {
		this.isClearAll = true;
		entity.costingRuleName = null;
		if (this.isModifyPricePlan) {
			this.updateIldPricePlan(entity);
			return;
		} else {
			const payload = cloneDeep({ ...this.pricePlan }) ?? {};
			payload?.ildVoice?.countries?.map((x) => {
				if (x.countryName === entity.countryName) x.costingRuleName = null;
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

<style scoped></style>
