<template>
	<tmo-price-type-wrapper
		create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
		:heading="$t('app.tab.tmo.COMBINED_UNITS')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:tab-restriction="TAB_RESTRICTION_COMBINED_UNITS"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template v-if="!dataLoading">
			<template v-if="selectedEntity">
				<entity-form
					v-if="selectedEntity"
					ref="entityForm"
					:details-fields-name="configOverride"
					:input-entity="selectedEntity"
					:action-override="actionOverride"
					:tab-restriction="TAB_RESTRICTION_COMBINED_UNITS"
					disable-controls
					:dynamic-disable-function="dynamicDisableFunction"
					:dynamic-disabled-config="dynamicDisabledConfig"
					@input="handleInputEntity"
				>
					<template
						v-slot:custom.dataPricingSchema="{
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
							:value="simpleGetter('dataPricingSchema', currentDataPricingSchemaList)"
							:items="currentDataPricingSchemaList"
							:label="label"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							hide-refresh
							hide-details
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.dataIncludeEvents="{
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
							:value="simpleGetter(formField.value)"
							:items="!disabled ? includedClassDataValues : []"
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
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.dataExcludeEvents="{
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
							:value="simpleGetter(formField.value)"
							:items="excludedClassDataValues"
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
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.voicePricingSchema="{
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
							:value="simpleGetter('voicePricingSchema', currentVoicePricingSchemaList)"
							:items="currentVoicePricingSchemaList"
							:label="label"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							hide-refresh
							hide-details
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.voiceIncludeEvents="{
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
							:value="simpleGetter(formField.value)"
							:items="!disabled ? includedClassVoiceValues : []"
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
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.voiceExcludeEvents="{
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
							:value="simpleGetter(formField.value)"
							:items="excludedClassVoiceValues"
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
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.smsPricingSchema="{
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
							:value="simpleGetter('smsPricingSchema', currentSmsPricingSchemaList)"
							:items="currentSmsPricingSchemaList"
							:label="label"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							hide-refresh
							hide-details
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.smsIncludeEvents="{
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
							:value="simpleGetter(formField.value)"
							:items="!disabled ? includedClassSMSValues : []"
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
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>

					<template
						v-slot:custom.smsExcludeEvents="{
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
							:value="simpleGetter(formField.value)"
							:items="excludedClassSMSValues"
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
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>
				</entity-form>
			</template>

			<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
				{{ $t('app.label.NO_DATA') }}
			</div>
		</template>

		<template v-else>
			<tmo-loader :loading="dataLoading" />
		</template>
	</tmo-price-type-wrapper>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { CombinedUnitsModel } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.model';
import { namespace } from 'vuex-class';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import moment from 'moment';
import store from '@/store/store';
import { compareStrings } from '@/utils/helpers/compare.helper';
import cloneDeep from 'lodash-es/cloneDeep';
import isEmpty from 'lodash-es/isEmpty';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import EntityForm from '@/components/commons/EntityForm.vue';
import Formatters from '@/utils/Formatters';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { v4 as uuid } from 'uuid';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { transformToCombinedUnitsModel } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.helper';
import { TimelineChip } from '@/models/TimelineChip.model';
import { TimelineItem } from '@/models/TimelineItem.model';
import { Partner } from '@/models/Partner.model';
import { SimpleObject } from '@/models/SimpleObject.model';
import _ from 'lodash';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const pricePlan = namespace('pricePlans');

@Component({
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityReferenceFieldAutocomplete,
	},
})
export default class CombinedUnitsFormModifyModeComponent extends Vue {
	@Prop() inputEntity!: CombinedUnitsModel;
	@Prop() pricePlanId!: string;
	public eventClassDataValues: SimpleObject[] = [];
	public eventClassVoiceValues: SimpleObject[] = [];
	public eventClassSMSValues: SimpleObject[] = [];
	public includedClassDataValues: SimpleObject[] = [];
	public excludedClassDataValues: SimpleObject[] = [];
	public includedClassVoiceValues: SimpleObject[] = [];
	public excludedClassVoiceValues: SimpleObject[] = [];
	public includedClassSMSValues: SimpleObject[] = [];
	public excludedClassSMSValues: SimpleObject[] = [];
	public chipsItems: TimelineChip[] = [];
	public dataPricingSchemaList = [];
	public voicePricingSchemaList = [];
	public smsPricingSchemaList = [];
	public currentDataPricingSchemaList = [];
	public TAB_RESTRICTION_COMBINED_UNITS = TAB_RESTRICTION_KEYS.COMBINED_UNITS;
	public currentVoicePricingSchemaList = [];
	public currentSmsPricingSchemaList = [];
	public chipsLoading = false;
	public dataLoading = false;
	private DATA = 'GPRS';
	private VOICE = 'Voice';
	private SMS = 'SMS';

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: (pricePlanId: string, action: string) => any;

	@changeRequest.Getter
	public getCurrentPartner!: Partner;

	@pricing.Getter
	public getPricePlanSelectedItem!: (param: string) => TimelineItem;

	@pricing.Getter
	public getPricePlanActiveItemId!: (pricePlanId: string) => string;

	@pricing.Getter
	public getRatingAccountNum!: string;

	@pricing.Getter
	public getRatingAccountTariffID!: string;

	@pricePlan.Getter
	public getPenaltyFee!: string;

	@pricing.Getter
	public getPricePlanId!: string;

	@Watch('selectedEntity')
	selectedEntityChanged(selectedEntity: TimelineItem) {
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}

			return { ...chip };
		});

		this.updateRateData(selectedEntity);
	}

	@Watch('eventClassDataValues')
	updateClassData() {
		this.filterEventClassFields();
	}

	@Watch('eventClassVoiceValues')
	updateClassVoice() {
		this.filterEventClassFields();
	}

	@Watch('eventClassSMSValues')
	updateClassSMS() {
		this.filterEventClassFields();
	}

	get dynamicDisabledConfig() {
		return {
			validFrom: () => false,
		};
	}

	mounted() {
		this.getPricingList();
	}

	filterEventClassFields(): void {
		const entityFormPayload: CombinedUnitsModel = {
			...this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.COMBINED_UNITS),
		};

		const selectedDataIncluded = entityFormPayload?.dataIncludeEvents?.map((item) => item.id);
		const selectedDataExcluded = entityFormPayload?.dataExcludeEvents?.map((item) => item.id);
		const selectedVoiceIncluded = entityFormPayload?.voiceIncludeEvents?.map((item) => item.id);
		const selectedVoiceExcluded = entityFormPayload?.voiceExcludeEvents?.map((item) => item.id);
		const selectedSMSIncluded = entityFormPayload?.smsIncludeEvents?.map((item) => item.id);
		const selectedSMSExcluded = entityFormPayload?.smsExcludeEvents?.map((item) => item.id);

		this.includedClassDataValues = selectedDataExcluded?.length
			? this.eventClassDataValues.filter((item) => !selectedDataExcluded?.includes(item.id))
			: this.eventClassDataValues;

		this.excludedClassDataValues = selectedDataIncluded?.length
			? this.eventClassDataValues.filter((item) => !selectedDataIncluded?.includes(item.id))
			: this.eventClassDataValues;

		this.includedClassVoiceValues = selectedVoiceExcluded?.length
			? this.eventClassVoiceValues.filter((item) => !selectedVoiceExcluded?.includes(item.id))
			: this.eventClassVoiceValues;

		this.excludedClassVoiceValues = selectedVoiceIncluded?.length
			? this.eventClassVoiceValues.filter((item) => !selectedVoiceIncluded?.includes(item.id))
			: this.eventClassVoiceValues;

		this.includedClassSMSValues = selectedSMSExcluded?.length
			? this.eventClassSMSValues.filter((item) => !selectedSMSExcluded?.includes(item.id))
			: this.eventClassSMSValues;

		this.excludedClassSMSValues = selectedSMSIncluded?.length
			? this.eventClassSMSValues.filter((item) => !selectedSMSIncluded?.includes(item.id))
			: this.eventClassSMSValues;
	}

	created() {
		this.fetchEventClassValues();
		this.initPricePlanConfiguration();
		this.filterEventClassFields();
	}

	beforeDestroy() {
		const payload: CombinedUnitsModel = { ...this.selectedEntity };

		if (!isEmpty(payload) && !payload.data && !payload.voice && !payload.sms) {
			EventBus.$emit('global-warning', this.$t('validations.messages.cupAtLeastOneEventType'));
		}
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.COMBINED_UNITS);
	}

	fetchEventClassValues(): void {
		RepositoryFactory.get('repoEventClass')
			.getList(this.DATA)
			.then(({ data: data }) => {
				this.eventClassDataValues = [...data];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});

		RepositoryFactory.get('repoEventClass')
			.getList(this.VOICE)
			.then(({ data: data }) => {
				data = data?.filter((x) => !x.name.includes('911'));
				this.eventClassVoiceValues = [...data];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});

		RepositoryFactory.get('repoEventClass')
			.getList(this.SMS)
			.then(({ data: data }) => {
				this.eventClassSMSValues = [...data];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	get actionOverride(): boolean {
		const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();

		return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
	}

	get configOverride(): string {
		const selectedEntityStatus = this.selectedEntity?.status;

		return PRICE_PLAN_STATUSES.NEW === selectedEntityStatus
			? 'formCombinedUnitsPricePlan'
			: 'formCombinedUnitsPricePlanView';
	}

	get selectedEntity(): TimelineItem {
		let pricingSchemaObject = {};
		let defaultSchema;
		const selectedEntity = this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.COMBINED_UNITS);
		if (selectedEntity?.data)
			this.setPricingSchemaList('Data', selectedEntity?.dataCustomizedPricing);
		if (selectedEntity?.voice)
			this.setPricingSchemaList('Voice', selectedEntity?.voiceCustomizedPricing);
		if (selectedEntity?.sms) this.setPricingSchemaList('SMS', selectedEntity?.smsCustomizedPricing);

		if (selectedEntity?.data) {
			defaultSchema = this.currentDataPricingSchemaList.filter(
				(schema) => schema.name === selectedEntity?.dataPricingName
			);
			pricingSchemaObject.dataPricingSchema = defaultSchema[0];
		}
		if (selectedEntity?.voice) {
			defaultSchema = this.currentVoicePricingSchemaList.filter(
				(schema) => schema.name === selectedEntity?.voicePricingName
			);
			pricingSchemaObject.voicePricingSchema = defaultSchema[0];
		}
		if (selectedEntity?.sms) {
			defaultSchema = this.currentSmsPricingSchemaList.filter(
				(schema) => schema.name === selectedEntity?.smsPricingName
			);
			pricingSchemaObject.smsPricingSchema = defaultSchema[0];
		}

		return { ...selectedEntity, ...pricingSchemaObject };
	}

	get showActions(): boolean {
		return !this.chipsLoading && !this.dataLoading && !isEmpty(this.selectedEntity?.fakeId);
	}

	get showDuplicateAction(): boolean {
		return this.showActions && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}

	get showDeleteAction(): boolean {
		const status = this.selectedEntity?.status;
		return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
	}

	get showResetAction(): boolean {
		return this.showActions && this.selectedEntity?.status === PRICE_PLAN_STATUSES.NEW;
	}

	get computedDeletedCombinedUnitsPricePlanById(): any {
		return this.getChangeSetPayloadByActionAndId(
			this.pricePlanId,
			WIZARD_ACTIONS.DELETE_PRICE_PLAN_COMBINED_UNITS
		);
	}

	public async fetchTimeline(): Promise<TimelineItem[]> {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getCombinedTimeline(
				this.getCurrentPartner.id,
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				PRICE_PLAN_TYPE_MAPPING_TO_API.COMBINED_UNITS,
				this.getPenaltyFee
			);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		} finally {
			this.chipsLoading = false;
		}
	}

	public async updateRateData(entity: TimelineItem): Promise<void> {
		if (entity.isDataFetched !== false) {
			return;
		}

		const rate = await this.fetchRateDataFromPartner(entity);

		const updatedEntity = { ...entity, ...rate, isDataFetched: true };
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}

	public async fetchRateDataFromPartner(entity: TimelineItem): Promise<CombinedUnitsModel> {
		try {
			this.dataLoading = true;

			const { data } = await RepositoryFactory.get('repoPricePlanList').getPlanRates(
				'combined-units',
				this.pricePlanId,
				entity.validFrom
			);
			data?.combinedInfo?.map((cu) => {
				if (cu.customizedPricing) cu.pricingName = PRICE_PLAN_TYPE.CUSTOMIZED;
			});
			return transformToCombinedUnitsModel({ ...data, validFrom: entity.validFrom });
		} catch (e) {
			EventBus.$emit('global-error', e);
			return {};
		} finally {
			this.dataLoading = false;
		}
	}

	public async initPricePlanConfiguration(): Promise<void> {
		try {
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchTimeline(),
				this.getPricePlanFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public getPreparedTimeline(timeline: TimelineItem[]): TimelineItem[] {
		const sortedRates = timeline.sort((a, b) =>
			compareStrings(
				moment(a.validFrom).format(Formatters.DATE_FORMAT),
				moment(b.validFrom).format(Formatters.DATE_FORMAT)
			)
		);

		const today = moment().format(Formatters.DATE_FORMAT);

		return sortedRates.map((rate, index, rates) => {
			const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
			const nextValidFromMomentDate =
				rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

			const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
			const nextIsBefore =
				nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

			let status: string;

			if (currentIsBefore && nextIsBefore) {
				status = PRICE_PLAN_STATUSES.EXPIRED;
			} else if (currentIsBefore && !nextIsBefore) {
				status = PRICE_PLAN_STATUSES.ACTIVE;
			} else {
				status = PRICE_PLAN_STATUSES.FUTURE;
			}

			return {
				...rate,
				status,
				fakeId: uuid(),
				isDataFetched: false,
			};
		});
	}

	public setConfiguration(partnerRates: TimelineItem[], changeSetRates: any): void {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status
				? { ...rate, fakeId: rate.id }
				: { ...rate, fakeId: rate.id, status: PRICE_PLAN_STATUSES.NEW };
		});

		const allRates = mergeBriefObjectsArrayToObjectsArray(
			changeSetRatesWithStatuses,
			preparedTimeline,
			'validFrom'
		);

		const activeRateId =
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddSelectedItemId(activeRateId);

		const chips = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}

	public async getPricePlanFromChangeSet(): Promise<any> {
		const upsertPricePlan = this.getChangeSetPayloadByActionAndId(
			this.pricePlanId,
			WIZARD_ACTIONS.UPSERT_PRICE_PLAN_COMBINED_UNITS
		);

		const deletedPricePlan = this.getChangeSetPayloadByActionAndId(
			this.pricePlanId,
			WIZARD_ACTIONS.DELETE_PRICE_PLAN_COMBINED_UNITS
		);

		const deletedRatesFromChangeSet =
			deletedPricePlan?.combinedUnits?.map((rate) => {
				const id = rate.rateId ?? uuid();
				return { fakeId: id, id, status: PRICE_PLAN_STATUSES.DELETED, validFrom: rate.validFrom };
			}) ?? [];
		const upsertRatesFromChangeSet =
			cloneDeep(upsertPricePlan.combinedUnits)?.map((item) => {
				return { ...transformToCombinedUnitsModel(item), id: item.id, fakeId: item.fakeId };
			}) ?? [];

		return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
	}

	public setChipsItems(newItems: TimelineChip[]): void {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	public async onEntityCreated(entity: CombinedUnitsModel): Promise<void> {
		try {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			const newEntity = {
				...entity,
			};

			this.dispatchAddItemData(newEntity, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public async onDuplicate(entity: CombinedUnitsModel): Promise<void> {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity.validFrom,
			id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		const selectedEntity = { ...cloneDeep(this.selectedEntity), validFrom: entity.validFrom };
		this.dispatchAddItemData(selectedEntity, id, PRICE_PLAN_STATUSES.NEW);
		this.dispatchAddSelectedItemId(id);

		this.setChipsItems([newChipsItem]);
	}

	public onDelete(): void {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.COMBINED_UNITS));
			store.dispatch('pricing/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.COMBINED_UNITS,
				id: selectedEntityId,
			});

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
		} else {
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.DELETED,
			};
			this.dispatchUpdateItemStatus(statusPayload);
		}
	}

	public onReset(): void {
		const formRef: any = this.$refs.entityForm;
		if (this.selectedEntity) {
			formRef.cellsArray.forEach((cell) => {
				if (cell.value !== 'validFrom') delete this.selectedEntity[cell.value];
			});
			formRef.handleEntityChange();
			this.dispatchUpdateItemData(this.selectedEntity);
		}
	}

	public handleInputEntity(entity: CombinedUnitsModel): void {
		if (entity?.dataPricingSchema) {
			this.setPricingSchemaList('Data', false);
			entity.dataPricingName = entity?.dataPricingSchema?.name;
			entity.dataIncludeEvents = entity?.dataPricingSchema?.eventClass;
		}
		if (entity?.data === true || entity?.dataCustomizedPricing === false) {
			this.setPricingSchemaList('Data', false);
			const defaultSchema = this.currentDataPricingSchemaList.filter((schema) => schema.default);
			if (defaultSchema) {
				entity.dataPricingSchema = defaultSchema[0];
				entity.dataPricingName = defaultSchema[0].name;
				entity.dataIncludeEvents = defaultSchema[0].eventClass;
				entity.dataExcludeEvents = [];
			}
		}
		if (entity?.dataCustomizedPricing) {
			this.setPricingSchemaList('Data', true);
			const defaultSchema = this.currentDataPricingSchemaList;
			if (defaultSchema) {
				entity.dataPricingSchema = defaultSchema[0];
				entity.dataPricingName = defaultSchema[0].name;
			}
		}

		if (entity?.voicePricingSchema) {
			this.setPricingSchemaList('Voice', false);
			entity.voicePricingName = entity?.voicePricingSchema?.name;
			entity.voiceIncludeEvents = entity?.voicePricingSchema?.eventClass;
		}
		if (entity?.voice === true || entity?.voiceCustomizedPricing === false) {
			this.setPricingSchemaList('Voice', false);
			const defaultSchema = this.currentVoicePricingSchemaList.filter((schema) => schema.default);
			if (defaultSchema) {
				entity.voicePricingSchema = defaultSchema[0];
				entity.voicePricingName = defaultSchema[0].name;
				entity.voiceIncludeEvents = defaultSchema[0].eventClass;
				entity.voiceExcludeEvents = [];
			}
		}
		if (entity?.voiceCustomizedPricing) {
			this.setPricingSchemaList('Voice', true);
			const defaultSchema = this.currentVoicePricingSchemaList;
			if (defaultSchema) {
				entity.voicePricingSchema = defaultSchema[0];
				entity.voicePricingName = defaultSchema[0].name;
			}
		}

		if (entity?.smsPricingSchema) {
			this.setPricingSchemaList('SMS', false);
			entity.smsPricingName = entity?.smsPricingSchema?.name;
			entity.smsIncludeEvents = entity?.smsPricingSchema?.eventClass;
		}
		if (entity?.sms === true || entity?.smsCustomizedPricing === false) {
			this.setPricingSchemaList('SMS', false);
			const defaultSchema = this.currentSmsPricingSchemaList.filter((schema) => schema.default);
			if (defaultSchema) {
				entity.smsPricingSchema = defaultSchema[0];
				entity.smsPricingName = defaultSchema[0].name;
				entity.smsIncludeEvents = defaultSchema[0].eventClass;
				entity.smsExcludeEvents = [];
			}
		}
		if (entity?.smsCustomizedPricing) {
			this.setPricingSchemaList('SMS', true);
			const defaultSchema = this.currentSmsPricingSchemaList;
			if (defaultSchema) {
				entity.smsPricingSchema = defaultSchema[0];
				entity.smsPricingName = defaultSchema[0].name;
			}
		}
		this.dispatchUpdateItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
		this.filterEventClassFields();
	}

	async fetchedRelevantEventClass(usageType, entity): Promise<any> {
		await RepositoryFactory.get('repoPricingSchema')
			.getList(
				'CU',
				usageType,
				this.getCurrentPartner?.id,
				null,
				this.getCurrentPartner?.itaPartner ? true : false
			)
			.then(({ data: data }) => {
				data = data.map((el) => {
					return el['eventClass'];
				});
				data = data.flat();
				data = _.uniqWith(data, _.isEqual);
				switch (usageType) {
					case 'Data':
						entity.dataIncludeEvents = data;
						this.dispatchUpdateItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
						break;
					case 'Voice':
						entity.voiceIncludeEvents = data;
						this.dispatchUpdateItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
						break;
					case 'SMS':
						entity.smsIncludeEvents = data;
						this.dispatchUpdateItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
						break;
				}
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	public dynamicDisableFunction(): boolean {
		return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
	}

	public onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	public dispatchUpdateItemStatus(statusPayload: any): void {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.COMBINED_UNITS,
			payload: statusPayload,
		});
	}

	public dispatchUpdateItemData(item: CombinedUnitsModel): void {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.COMBINED_UNITS,
			payload: item,
		});
	}

	public dispatchAddSelectedItemId(id: string): void {
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.COMBINED_UNITS,
			id,
		});
	}

	public dispatchAddItemData(entity: CombinedUnitsModel, id: string, status: string): void {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.COMBINED_UNITS,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	public dispatchUpdateItemsData(items: any): void {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.COMBINED_UNITS,
			payload: items,
		});
	}

	getPricingList() {
		this.fetchPricingSchema('Data');
		this.fetchPricingSchema('Voice');
		this.fetchPricingSchema('SMS');
	}

	fetchPricingSchema(usageType): void {
		RepositoryFactory.get('repoPricingSchema')
			.getList(
				'CU',
				usageType,
				this.getCurrentPartner?.id,
				null,
				this.getCurrentPartner?.itaPartner ? true : false
			)
			.then(({ data: data }) => {
				const mappedData = data?.map((schema, index) => ({
					id: schema.id ?? index,
					name: schema.pricingName,
					default: schema.defaultSchema,
					eventClass: schema.eventClass,
				}));
				switch (usageType) {
					case 'Data':
						this.dataPricingSchemaList = mappedData;
						break;
					case 'Voice':
						this.voicePricingSchemaList = mappedData;
						break;
					case 'SMS':
						this.smsPricingSchemaList = mappedData;
						break;
				}
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	setPricingSchemaList(usageType, customizedSchema) {
		const customized = [
			{
				id: 99,
				name: PRICE_PLAN_TYPE.CUSTOMIZED,
			},
		];
		if (usageType === 'Data') {
			this.currentDataPricingSchemaList = customizedSchema
				? customized
				: this.dataPricingSchemaList;
		}
		if (usageType === 'Voice') {
			this.currentVoicePricingSchemaList = customizedSchema
				? customized
				: this.voicePricingSchemaList;
		}
		if (usageType === 'SMS') {
			this.currentSmsPricingSchemaList = customizedSchema ? customized : this.smsPricingSchemaList;
		}
	}
}
</script>

<style scoped></style>
