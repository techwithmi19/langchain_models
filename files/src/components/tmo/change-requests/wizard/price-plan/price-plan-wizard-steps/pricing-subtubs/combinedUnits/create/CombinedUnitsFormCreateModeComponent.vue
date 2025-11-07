<template>
	<div>
		<tmo-price-type-wrapper
			:show-chip="false"
			:show-reset-action="true"
			:show-delete-action="true"
			@delete="onDelete"
			@reset="onReset"
		></tmo-price-type-wrapper>
		<entity-form
			ref="genericPriceComponent"
			details-fields-name="formCombinedUnitsPricePlan"
			disable-controls
			:input-entity="inputEntity"
			:action-override="actionOverride"
			:tab-restriction="TAB_RESTRICTION_COMBINED_UNITS"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		>
			<template v-slot:formRowTitle="{ formRow }">
				<p class="price-form-component__title">{{ formRow.title }}</p>
			</template>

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
	</div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityListField from '@/components/commons/EntityListField.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import isEmpty from 'lodash-es/isEmpty';
import {
	CombinedUnitsModel,
	CombinedUnitsPayload,
} from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.model';
import { transformToCombinedUnitsPayload } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.helper';
import { SimpleObject } from '@/models/SimpleObject.model';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { namespace } from 'vuex-class';
import { Partner } from '@/models/Partner.model';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const changeRequest = namespace('changeRequest');
const pricing = namespace('pricing');

@Component({
	components: {
		EntityForm,
		EntityListField,
		EntityReferenceFieldAutocomplete,
		TmoPriceTypeWrapper,
	},
})
export default class CombinedUnitsFormCreateModeComponent extends Vue {
	@Prop() inputEntity!: CombinedUnitsModel;
	public payload!: CombinedUnitsModel;
	public entity!: CombinedUnitsModel;
	public eventClassDataValues: SimpleObject[] = [];
	public eventClassVoiceValues: SimpleObject[] = [];
	public eventClassSMSValues: SimpleObject[] = [];
	public includedClassDataValues: SimpleObject[] = [];
	public excludedClassDataValues: SimpleObject[] = [];
	public includedClassVoiceValues: SimpleObject[] = [];
	public excludedClassVoiceValues: SimpleObject[] = [];
	public includedClassSMSValues: SimpleObject[] = [];
	public excludedClassSMSValues: SimpleObject[] = [];
	public dataPricingSchemaList = [];
	public voicePricingSchemaList = [];
	public smsPricingSchemaList = [];
	public currentDataPricingSchemaList = [];
	public currentVoicePricingSchemaList = [];
	public currentSmsPricingSchemaList = [];
	public TAB_RESTRICTION_COMBINED_UNITS = TAB_RESTRICTION_KEYS.COMBINED_UNITS;
	private DATA = 'GPRS';
	private VOICE = 'Voice';
	private SMS = 'SMS';
	private itaPartner = false;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: (action: string) => any;

	@changeRequest.Getter
	public getCurrentPartner!: Partner;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@pricing.Getter
	public getPricePlanId!: string;

	get actionOverride(): string {
		return isEmpty(this.inputEntity) ? 'create' : 'edit';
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

	get hideNullifyConfig() {
		return {
			validFrom: () => false,
		};
	}

	filterEventClassFields(): void {
		const entityFormPayload = this.actionOverride === 'create' ? this.entity : this.payload;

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

	handleEntityDelta({ entityDelta, formFieldValue }): void {
		if (
			entityDelta !== undefined &&
			this.inputEntity !== null &&
			entityDelta[formFieldValue] !== this.inputEntity[formFieldValue]
		) {
			if (this.inputEntity[formFieldValue] === undefined && entityDelta[formFieldValue] === null) {
				return;
			}
			this.payload = cloneDeep(this.entity);
		}
		if (formFieldValue === 'dataCustomizedPricing' && this.entity[formFieldValue]) {
			this.setPricingSchemaList('Data', true);
			const defaultSchema = this.currentDataPricingSchemaList;
			if (defaultSchema) {
				this.entity.dataPricingName = defaultSchema[0].name;
				this.entity.dataPricingSchema = defaultSchema[0];
				if (this.payload) {
					this.payload.dataPricingName = defaultSchema[0].name;
					this.payload.dataPricingSchema = defaultSchema[0];
				}
				this.$refs.genericPriceComponent.simpleSetter('dataPricingSchema', defaultSchema[0]);
			}
		}
		if (
			(formFieldValue === 'dataCustomizedPricing' && !this.entity[formFieldValue]) ||
			(formFieldValue === 'data' && this.entity[formFieldValue])
		) {
			this.setPricingSchemaList('Data', false);
			const defaultSchema = this.currentDataPricingSchemaList.filter((schema) => schema.default);
			if (defaultSchema) {
				this.$refs.genericPriceComponent.simpleSetter('dataPricingSchema', defaultSchema[0]);
				if (this.payload) {
					this.payload.dataIncludeEvents = defaultSchema[0].eventClass;
					this.payload.dataExcludeEvents = [];
					this.payload.dataPricingName = defaultSchema[0].name;
					this.payload.dataPricingSchema = defaultSchema[0];
				}
				if (this.entity) {
					this.entity.dataIncludeEvents = defaultSchema[0].eventClass;
					this.entity.dataExcludeEvents = [];
					this.entity.dataPricingName = defaultSchema[0].name;
					this.entity.dataPricingSchema = defaultSchema[0];
				}
			}
		}
		if (formFieldValue === 'dataPricingSchema') {
			if (this.payload) {
				this.payload.dataIncludeEvents = this.entity?.dataPricingSchema?.eventClass;
				this.payload.dataPricingName = this.entity?.dataPricingSchema?.name;
			}
			if (this.entity) {
				this.entity.dataIncludeEvents = this.entity?.dataPricingSchema?.eventClass;
				this.entity.dataPricingName = this.entity?.dataPricingSchema?.name;
			}
		}

		if (formFieldValue === 'voiceCustomizedPricing' && this.entity[formFieldValue]) {
			this.setPricingSchemaList('Voice', true);
			const defaultSchema = this.currentVoicePricingSchemaList;
			if (defaultSchema) {
				this.entity.voicePricingName = defaultSchema[0].name;
				this.entity.voicePricingSchema = defaultSchema[0];
				if (this.payload) {
					this.payload.voicePricingName = defaultSchema[0].name;
					this.payload.voicePricingSchema = defaultSchema[0];
				}
				this.$refs.genericPriceComponent.simpleSetter('voicePricingSchema', defaultSchema[0]);
			}
		}
		if (
			(formFieldValue === 'voiceCustomizedPricing' && !this.entity[formFieldValue]) ||
			(formFieldValue === 'voice' && this.entity[formFieldValue])
		) {
			this.setPricingSchemaList('Voice', false);
			const defaultSchema = this.currentVoicePricingSchemaList.filter((schema) => schema.default);
			if (defaultSchema) {
				this.$refs.genericPriceComponent.simpleSetter('voicePricingSchema', defaultSchema[0]);
				if (this.payload) {
					this.payload.voiceIncludeEvents = defaultSchema[0].eventClass;
					this.payload.voiceExcludeEvents = [];
					this.payload.voicePricingName = defaultSchema[0].name;
					this.payload.voicePricingSchema = defaultSchema[0];
				}
				if (this.entity) {
					this.entity.voiceIncludeEvents = defaultSchema[0].eventClass;
					this.entity.voiceExcludeEvents = [];
					this.entity.voicePricingName = defaultSchema[0].name;
					this.entity.voicePricingSchema = defaultSchema[0];
				}
			}
		}
		if (formFieldValue === 'voicePricingSchema') {
			if (this.payload) {
				this.payload.voiceIncludeEvents = this.entity?.voicePricingSchema?.eventClass;
				this.payload.voicePricingName = this.entity?.voicePricingSchema?.name;
			}
			if (this.entity) {
				this.entity.voiceIncludeEvents = this.entity?.voicePricingSchema?.eventClass;
				this.entity.voicePricingName = this.entity?.voicePricingSchema?.name;
			}
		}

		if (formFieldValue === 'smsCustomizedPricing' && this.entity[formFieldValue]) {
			this.setPricingSchemaList('SMS', true);
			const defaultSchema = this.currentSmsPricingSchemaList;
			if (defaultSchema) {
				this.entity.smsPricingName = defaultSchema[0].name;
				this.entity.smsPricingSchema = defaultSchema[0];
				if (this.payload) {
					this.payload.smsPricingName = defaultSchema[0].name;
					this.payload.smsPricingSchema = defaultSchema[0];
				}
				this.$refs.genericPriceComponent.simpleSetter('smsPricingSchema', defaultSchema[0]);
			}
		}
		if (
			(formFieldValue === 'smsCustomizedPricing' && !this.entity[formFieldValue]) ||
			(formFieldValue === 'sms' && this.entity[formFieldValue])
		) {
			this.setPricingSchemaList('SMS', false);
			const defaultSchema = this.currentSmsPricingSchemaList.filter((schema) => schema.default);
			if (defaultSchema) {
				this.$refs.genericPriceComponent.simpleSetter('smsPricingSchema', defaultSchema[0]);
				if (this.payload) {
					this.payload.smsIncludeEvents = defaultSchema[0].eventClass;
					this.payload.smsExcludeEvents = [];
					this.payload.smsPricingName = defaultSchema[0].name;
					this.payload.smsPricingSchema = defaultSchema[0];
				}
				if (this.entity) {
					this.entity.smsIncludeEvents = defaultSchema[0].eventClass;
					this.entity.smsExcludeEvents = [];
					this.entity.smsPricingName = defaultSchema[0].name;
					this.entity.smsPricingSchema = defaultSchema[0];
				}
			}
		}
		if (formFieldValue === 'smsPricingSchema') {
			if (this.payload) {
				this.payload.smsIncludeEvents = this.entity?.smsPricingSchema?.eventClass;
				this.payload.smsPricingName = this.entity?.smsPricingSchema?.name;
			}
			if (this.entity) {
				this.entity.smsIncludeEvents = this.entity?.smsPricingSchema?.eventClass;
				this.entity.smsPricingName = this.entity?.smsPricingSchema?.name;
			}
		}
		this.filterEventClassFields();
	}

	handleEntityUpdated(entity: CombinedUnitsModel): void {
		this.entity = entity;
		this.filterEventClassFields();
	}

	async prepareEntityFormPayload(): Promise<CombinedUnitsPayload> {
		const entityFormPayload = this.actionOverride === 'create' ? this.entity : this.payload;
		let result: CombinedUnitsPayload;
		if (isEmpty(entityFormPayload)) {
			return {};
		}
		if (!isEmpty(entityFormPayload)) {
			result = {
				...this.inputEntity,
				...entityFormPayload,
			};
		} else {
			result = {
				...this.inputEntity,
			};
		}

		return transformToCombinedUnitsPayload(result);
	}

	async fetchedRelevantEventClass(usageType, entityFormPayload, onLoad = false): Promise<any> {
		await RepositoryFactory.get('repoPricingSchema')
			.getList('CU', usageType, null, null, this.itaPartner ? true : false)
			.then(({ data: data }) => {
				let defaultSchema;
				const mappedData = data.map((schema, index) => ({
					id: schema.id ?? index,
					name: schema.pricingName,
					default: schema.defaultSchema,
					eventClass: schema.eventClass,
				}));
				if (usageType === 'Data') {
					this.dataPricingSchemaList = mappedData;
					if (onLoad) {
						defaultSchema = this.dataPricingSchemaList?.filter(
							(x) =>
								x?.eventClass?.map((y) => y.id)?.join() ==
								this.inputEntity?.dataIncludeEvents?.map((z) => z.id)?.join()
						);
					} else {
						defaultSchema = this.dataPricingSchemaList.filter((schema) => schema.default);
					}
					this.$refs.genericPriceComponent.simpleSetter('dataPricingSchema', defaultSchema[0]);
				}
				if (usageType === 'Voice') {
					this.voicePricingSchemaList = mappedData;
					if (onLoad) {
						defaultSchema = this.voicePricingSchemaList?.filter(
							(x) =>
								x?.eventClass?.map((y) => y.id)?.join() ==
								this.inputEntity?.voiceIncludeEvents?.map((z) => z.id)?.join()
						);
					} else {
						defaultSchema = this.voicePricingSchemaList.filter((schema) => schema.default);
					}
					this.$refs.genericPriceComponent.simpleSetter('voicePricingSchema', defaultSchema[0]);
				}
				if (usageType === 'SMS') {
					this.smsPricingSchemaList = mappedData;
					if (onLoad) {
						defaultSchema = this.smsPricingSchemaList?.filter(
							(x) =>
								x?.eventClass?.map((y) => y.id)?.join() ==
								this.inputEntity?.smsIncludeEvents?.map((z) => z.id)?.join()
						);
					} else {
						defaultSchema = this.smsPricingSchemaList.filter((schema) => schema.default);
					}
					this.$refs.genericPriceComponent.simpleSetter('smsPricingSchema', defaultSchema[0]);
				}
				switch (usageType) {
					case 'Data': {
						entityFormPayload.dataIncludeEvents = defaultSchema[0].eventClass;
						entityFormPayload.dataPricingName = defaultSchema[0].name;
						break;
					}
					case 'Voice': {
						entityFormPayload.voiceIncludeEvents = defaultSchema[0].eventClass;
						entityFormPayload.voicePricingName = defaultSchema[0].name;
						break;
					}
					case 'SMS': {
						entityFormPayload.smsIncludeEvents = defaultSchema[0].eventClass;
						entityFormPayload.smsPricingName = defaultSchema[0].name;
						break;
					}
				}
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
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

	async mounted() {
		this.setIta();
		this.fetchEventClassValues();
		this.filterEventClassFields();
		await this.getPricingSchemaList();
		this.getPricingList();
	}

	setIta() {
		const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
		this.itaPartner = this.getCurrentPartner?.itaPartner ?? partnerInfo?.itaPartner;
	}

	beforeDestroy() {
		if (!isEmpty(this.entity) && !this.entity.data && !this.entity.voice && !this.entity.sms) {
			EventBus.$emit('global-warning', this.$t('validations.messages.cupAtLeastOneEventType'));
		}
	}

	onReset() {
		const formRef: any = this.$refs.genericPriceComponent;
		if (this.inputEntity) {
			formRef.cellsArray.forEach((cell) => {
				delete this.inputEntity[cell.value];
			});
			formRef.handleEntityChange();
		}
		if (this.entity) {
			formRef.cellsArray.forEach((cell) => {
				delete this.entity[cell.value];
			});
			formRef.handleEntityChange();
		}

		const payload = this.getChangeSetPayloadByActionAndId(
			this.getPricePlanId,
			WIZARD_ACTIONS.UPSERT_PRICE_PLAN
		);
		if (this.getPricePlanId && payload?.combinedUnits) {
			delete payload.combinedUnits;
			const action = {
				action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
				payload,
			};
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', action)
				.then(() => this.postChangeRequest());
		}
	}

	onDelete() {
		this.inputEntity = {};
		this.entity = {};
		this.$store.dispatch('changeRequest/deletePricePlanType', {
			type: PRICE_PLAN_TYPE.COMBINED_UNITS,
			id: this.getPricePlanId,
		});
	}

	postChangeRequest() {
		this.$store
			.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			})
			.then(() => {
				const formRef: any = this.$refs.genericPriceComponent;
				formRef?.handleResetEntityDelta();
			});
	}

	getPricingList() {
		if (this.inputEntity?.data && !this.inputEntity.dataCustomizedPricing)
			this.setPricingSchemaList('Data', false);
		if (this.inputEntity?.data && this.inputEntity.dataCustomizedPricing)
			this.setPricingSchemaList('Data', true);
		if (this.inputEntity?.voice && !this.inputEntity.voiceCustomizedPricing)
			this.setPricingSchemaList('Voice', false);
		if (this.inputEntity?.voice && this.inputEntity.voiceCustomizedPricing)
			this.setPricingSchemaList('Voice', true);
		if (this.inputEntity?.sms && !this.inputEntity.smsCustomizedPricing)
			this.setPricingSchemaList('SMS', false);
		if (this.inputEntity?.sms && this.inputEntity.smsCustomizedPricing)
			this.setPricingSchemaList('SMS', true);

		if (this.inputEntity?.dataPricingName) {
			const defaultSchema = this.currentDataPricingSchemaList?.filter(
				(schema) => schema.name === this.inputEntity.dataPricingName
			);
			this.$refs.genericPriceComponent.simpleSetter('dataPricingSchema', defaultSchema[0]);
		}
		if (this.inputEntity?.voicePricingName) {
			const defaultSchema = this.currentVoicePricingSchemaList?.filter(
				(schema) => schema.name === this.inputEntity.voicePricingName
			);
			this.$refs.genericPriceComponent.simpleSetter('voicePricingSchema', defaultSchema[0]);
		}
		if (this.inputEntity?.smsPricingName) {
			const defaultSchema = this.currentSmsPricingSchemaList?.filter(
				(schema) => schema.name === this.inputEntity.smsPricingName
			);
			this.$refs.genericPriceComponent.simpleSetter('smsPricingSchema', defaultSchema[0]);
		}
	}

	setCustomPricingSchema(usageType) {
		const customized = [
			{
				id: 99,
				name: PRICE_PLAN_TYPE.CUSTOMIZED,
			},
		];
		if (usageType === 'Data') {
			this.dataPricingSchemaList = customized;
			this.$refs.genericPriceComponent.simpleSetter(
				'dataPricingSchema',
				this.dataPricingSchemaList[0]
			);
		}
		if (usageType === 'Voice') {
			this.voicePricingSchemaList = customized;
			this.$refs.genericPriceComponent.simpleSetter(
				'voicePricingSchema',
				this.voicePricingSchemaList[0]
			);
		}
		if (usageType === 'SMS') {
			this.smsPricingSchemaList = customized;
			this.$refs.genericPriceComponent.simpleSetter(
				'smsPricingSchema',
				this.smsPricingSchemaList[0]
			);
		}
	}

	async getPricingSchemaList() {
		await this.fetchPricingSchema('Data');
		await this.fetchPricingSchema('Voice');
		await this.fetchPricingSchema('SMS');
	}

	async fetchPricingSchema(usageType): void {
		await RepositoryFactory.get('repoPricingSchema')
			.getList('CU', usageType, null, null, this.itaPartner ? true : false)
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
