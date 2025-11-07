<template>
	<div>
		<entity-banner
			v-if="showPromotionNameError"
			class="mb-2"
			banner-width="100%"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			:banner-text="$t('app.label.tmo.SAME_PROMOTION_NAME_IN_PARTNER')"
		/>
		<entity-form
			v-if="!loadingPromotionInfo"
			ref="promotionInformation"
			disable-actions
			details-fields-name="formPromotionInfo"
			:input-entity="promotionData"
			:tab-restriction="TAB_RESTRICTION_PROMOTION_INFO"
			:action-override="actionOverride"
			:dynamic-disabled-config="dynamicDisabledPromotionInformationForm"
			@entity-updated-field="handleEntityUpdated"
			@entity-updated-delta="handleEntityDelta"
		>
			<template
				v-slot:custom.promotionStatus="{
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
					:items="filteredPromotionStatusValues"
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
		</entity-form>
		<tmo-loader v-else :loading="loadingPromotionInfo" bigger />
	</div>
</template>

<script lang="ts">
import { cloneDeep, isEmpty } from 'lodash-es';
import { Component, Prop, Vue, Watch, Emit } from 'vue-property-decorator';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PROMOTION_STATUS, PERIOD_TYPE } from '@/utils/mixins/enums/tmo/promotion';
import Formatters from '@/utils/Formatters';
import { namespace } from 'vuex-class';
import moment from 'moment-timezone';
import { SimpleObject } from '@/models/SimpleObject.model';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

const changeRequest = namespace('changeRequest');
const promotion = namespace('promotion');

@Component({
	components: { EntityForm, EntityReferenceFieldAutocomplete, EntityBanner, TmoLoader },
})
export default class PromotionInfoFormComponent extends Vue {
	public promotionData: any = null;
	public payload = null;
	public entity = null;
	public loadingPromotionInfo = false;
	public promotionStatusValues: SimpleObject[] = [];
	public filteredPromotionStatusValues: SimpleObject[] = [];
	public showPromotionNameError = false;
	public TAB_RESTRICTION_PROMOTION_INFO: string = TAB_RESTRICTION_KEYS.PROMOTION_INFO;

	@Prop()
	public readonly step!: number;

	@Prop()
	public readonly partner: any;

	@Prop()
	public readonly promotion!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public getPromotionId!: any;

	@changeRequest.Getter
	public isModifyPromotion!: any;

	@promotion.Getter
	private getAllPromotionNames!: any;

	@Watch('step')
	onStepChanged(nextStep, prevStep) {
		if (prevStep === 1 && nextStep === 2) {
			if (!isEmpty(this.promotionChangeSetById)) {
				this.updateChangeSet(this.computedEntity);
			} else if (!isEmpty(this.entity)) {
				this.addNewItemToChangeSet(this.getPromotionId, this.computedEntity);
			}
		}
	}

	@Watch('promotion', { immediate: true })
	getExistingPromotion(newPromotionValue) {
		if (newPromotionValue) {
			this.initPromotionInfo();
			this.loadingPromotionInfo = false;
			this.filterPromotionStatusValues();
		}
	}

	@Watch('promotionStatusValues')
	updateClassData() {
		this.filterPromotionStatusValues();
	}

	@Emit('disableNextButton')
	public disableNextButton(disableNextButton: boolean) {
		return disableNextButton;
	}

	get actionOverride(): string {
		return isEmpty(this.promotionData) ? 'create' : 'edit';
	}

	get dynamicDisabledPromotionInformationForm(): any {
		const currentStatus =
			this.promotionData?.promotionStatus?.name ?? this.promotionData?.promotionStatus;
		return this.isModifyPromotion
			? {
					promotionName: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
					campaignPeriod: () => currentStatus !== PROMOTION_STATUS.ACTIVE && !this.isItaPartner,
					campaignStartDate: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
					campaignEndDate: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
					promotionPeriodType: () =>
						currentStatus !== PROMOTION_STATUS.ACTIVE && !this.isItaPartner,
					promotionDurationUnit: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
					promotionDurationAge: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
					promotionStartDate: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
					promotionEndDate: () => currentStatus !== PROMOTION_STATUS.ACTIVE,
			  }
			: {
					campaignPeriod: () => !this.isItaPartner,
					promotionPeriodType: () => !this.isItaPartner,
			  };
	}

	get promotionChangeSetById(): any {
		return this.getChangeSetPayloadByActionAndId(
			this.getPromotionId,
			WIZARD_ACTIONS.UPSERT_PROMOTION
		);
	}

	get computedEntity(): any {
		return this.actionOverride === 'create' ? this.entity : this.payload;
	}

	get isItaPartner(): any {
		const partnerInfo: any = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return partnerInfo?.itaPartner || this.partner?.itaPartner;
	}

	async mounted() {
		await this.fetchPromotionStatusValues();
		this.initPromotionInfo();
	}

	public initPromotionInfo() {
		this.promotionData = this.getUpdatedPromotionInfo(this.promotionChangeSetById);
		this.disableNextButton(isEmpty(this.promotionData));

		if (this.promotionData?.discountPeriodType) {
			this.promotionData.promotionPeriodType = this.promotionData.promotionPeriodType?.id
				? this.promotionData.promotionPeriodType
				: this.promotionData.discountPeriodType === '1'
				? PERIOD_TYPE.DURATION_BASED
				: PERIOD_TYPE.CALENDAR_BASED;
			this.promotionData.promotionDurationUnit = this.promotionData.promotionDurationUnit?.id
				? this.promotionData.promotionDurationUnit
				: {
						id: this.promotionData.discountAgeUnits,
						name: this.promotionData.discountAgeUnits,
				  };
			this.promotionData.promotionDurationAge =
				this.promotionData?.promotionDurationAge ?? this.promotionData.discountAge;
		}
		if (this.isItaPartner) {
			const formRef: any = this.$refs.promotionInformation;
			if (!this.isModifyPromotion) {
				this.promotionData.promotionPeriodType = PERIOD_TYPE.CALENDAR_BASED;
			}
			if (formRef) {
				formRef.editFieldConfiguration('promotionStartDate', 'validateBillPeriod', true, false);
				formRef.editFieldConfiguration('promotionEndDate', 'validateBillPeriod', true, false);
				formRef.editFieldConfiguration(
					'promotionEndDate',
					'validateBillPeriodEndDate',
					true,
					false
				);
			}
		}
	}

	public getUpdatedPromotionInfo(promotionDataChange) {
		if (isEmpty(promotionDataChange)) {
			if (this.promotion) {
				return this.promotion;
			}

			return {};
		}
		return { ...this.promotion, ...promotionDataChange?.promotionInfo };
	}

	public updateChangeSet(crPayload) {
		if (crPayload) {
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PROMOTION,
					payload: {
						...this.promotionChangeSetById,
						promotionName: crPayload?.promotionName || this.promotion?.promotionName,
						promotionInfo: {
							...this.promotionChangeSetById?.promotionInfo,
							...crPayload,
							promotionDurationUnit: crPayload?.promotionDurationUnit?.id
								? crPayload?.promotionDurationUnit
								: this.promotionData?.promotionDurationUnit
								? this.promotionData?.promotionDurationUnit
								: null,
						},
					},
				})
				.then(() => this.resetEntity());
		}
	}

	public resetEntity() {
		const formRef: any = this.$refs.promotionInformation;
		if (formRef) {
			formRef.handleResetEntityDelta();
		}
		this.payload = null;
	}

	public handleEntityDelta({ entityDelta, formFieldValue }) {
		if (
			entityDelta !== undefined &&
			this.promotionData !== null &&
			entityDelta[formFieldValue] !== this.promotionData[formFieldValue]
		) {
			if (
				this.promotionData[formFieldValue] === undefined &&
				entityDelta[formFieldValue] === null
			) {
				return;
			}
			if (this.isItaPartner && !this.isModifyPromotion) {
				entityDelta.promotionPeriodType = PERIOD_TYPE.CALENDAR_BASED;
			}
			if (formFieldValue === 'promotionName' && !!entityDelta[formFieldValue]) {
				const promotionName =
					this.promotionChangeSetById?.promotionInfo?.promotionName ??
					this.promotion?.promotionName;
				if (promotionName === entityDelta.promotionName) {
					this.showPromotionNameError = false;
				} else if (this.getAllPromotionNames.includes(entityDelta.promotionName.toLowerCase())) {
					this.showPromotionNameError = true;
				} else {
					this.showPromotionNameError = false;
				}
				this.disableNextButton(this.showPromotionNameError);
			}
			if (
				formFieldValue === 'promotionPeriodType' &&
				entityDelta.promotionPeriodType?.id == PERIOD_TYPE.DURATION_BASED?.id
			) {
				delete entityDelta?.promotionStartDate;
				delete entityDelta?.promotionEndDate;
			}
			if (formFieldValue === 'campaignPeriod' && !entityDelta.campaignPeriod) {
				delete entityDelta?.campaignStartDate;
				delete entityDelta?.campaignEndDate;
			}
			this.payload = cloneDeep(entityDelta);
		}
	}

	public addNewItemToChangeSet(id, crPayload): void {
		if (crPayload) {
			this.$store
				.dispatch('changeRequest/addToChangeSet', {
					action: WIZARD_ACTIONS.UPSERT_PROMOTION,
					payload: {
						id,
						action: this.isModifyPromotion ? 'Modify' : 'Add',
						promotionName: crPayload.promotionName || this.promotion.promotionName,
						promotionInfo: {
							...crPayload,
							promotionDurationUnit: crPayload?.promotionDurationUnit?.id
								? crPayload?.promotionDurationUnit
								: this.promotionData?.discountAgeUnits
								? {
										id: this.promotionData?.discountAgeUnits,
										name: this.promotionData?.discountAgeUnits,
								  }
								: null,
						},
					},
				})
				.then(() => {
					this.resetEntity();
				});
		}
	}

	public handleEntityUpdated({ formFieldValue, entity }): void {
		const formRef: any = this.$refs.promotionInformation;
		if (formFieldValue === 'campaignStartDate' || formFieldValue === 'campaignEndDate') {
			this.setPromotionDefaultDates(entity);
		}
		if (
			formFieldValue === 'promotionPeriodType' &&
			entity.promotionPeriodType?.id == PERIOD_TYPE.CALENDAR_BASED?.id
		) {
			entity.promotionDurationUnit = null;
			entity.promotionDurationAge = null;
			this.setPromotionDefaultDates(entity);
			this.$refs?.promotionInformation?.editFieldConfiguration(
				'promotionDurationUnit',
				'tooltipMessageCode',
				'formPromotionInfo.promotionDurationUnitCalendarBased',
				false
			);
		}
		if (
			formFieldValue === 'promotionPeriodType' &&
			entity.promotionPeriodType?.id == PERIOD_TYPE.DURATION_BASED?.id
		) {
			delete entity?.promotionStartDate;
			delete entity?.promotionEndDate;
			delete this.promotionChangeSetById?.promotionInfo?.promotionStartDate;
			delete this.promotionChangeSetById?.promotionInfo?.promotionEndDate;
			delete this.promotionData?.promotionStartDate;
			delete this.promotionData?.promotionEndDate;
			this.$refs?.promotionInformation?.editFieldConfiguration(
				'promotionDurationUnit',
				'tooltipMessageCode',
				'formPromotionInfo.promotionDurationUnitDurationBased',
				false
			);
		}
		if (formFieldValue === 'campaignPeriod' && !entity.campaignPeriod) {
			delete entity?.campaignStartDate;
			delete entity?.campaignEndDate;
			delete this.promotionChangeSetById?.promotionInfo?.campaignStartDate;
			delete this.promotionChangeSetById?.promotionInfo?.campaignEndDate;
			delete this.promotionData?.campaignStartDate;
			delete this.promotionData?.campaignEndDate;
		}
		if (formFieldValue === 'promotionName' && !!entity.promotionName) {
			const promotionName =
				this.promotionChangeSetById?.promotionInfo?.promotionName ?? this.promotion?.promotionName;
			if (promotionName === entity.promotionName) {
				this.showPromotionNameError = false;
			} else if (this.getAllPromotionNames.includes(entity.promotionName.toLowerCase())) {
				this.showPromotionNameError = true;
			} else {
				this.showPromotionNameError = false;
			}
			this.disableNextButton(this.showPromotionNameError);
		}
		if (formFieldValue === 'promotionName' && !entity.promotionName) {
			this.disableNextButton(true);
		}

		this.entity = cloneDeep(entity);
	}

	public setPromotionDefaultDates(entity) {
		const formRef: any = this.$refs.promotionInformation;
		if (entity.campaignStartDate) {
			formRef.editFieldConfiguration(
				'promotionStartDate',
				'vee',
				'required|dateTimeNotInPastValidation|dateTimeInNumOfDaysPastValidation:@campaignStartDate,2',
				false
			);
			formRef.simpleSetter(
				'promotionStartDate',
				moment(entity.campaignStartDate).add(2, 'days').format(Formatters.DATE_FORMAT)
			);
		}
		if (entity.campaignEndDate) {
			formRef.simpleSetter(
				'promotionEndDate',
				moment(entity.campaignEndDate).add(2, 'days').format(Formatters.DATE_FORMAT)
			);
		}
	}

	public filterPromotionStatusValues(): void {
		if (!this.isModifyPromotion) {
			this.filteredPromotionStatusValues = this.promotionStatusValues;
			return;
		}

		const currentStatus =
			this.computedEntity?.promotionStatus ?? this.promotionData?.promotionStatus;

		switch (currentStatus?.name) {
			case PROMOTION_STATUS.ACTIVE:
				this.filteredPromotionStatusValues = this.promotionStatusValues.filter(
					(status) => status.name !== PROMOTION_STATUS.INACTIVE
				);
				break;
			case PROMOTION_STATUS.INACTIVE:
				this.filteredPromotionStatusValues = this.promotionStatusValues.filter(
					(status) => status.name !== (PROMOTION_STATUS.EXPIRED || PROMOTION_STATUS.TERMINATE)
				);
				break;
			case PROMOTION_STATUS.EXPIRED:
			case PROMOTION_STATUS.TERMINATE:
				this.filteredPromotionStatusValues = this.promotionStatusValues.filter(
					(status) => status.name == currentStatus?.name
				);
				break;
			default:
				this.filteredPromotionStatusValues = this.promotionStatusValues;
				break;
		}
	}

	public async fetchPromotionStatusValues(): Promise<void> {
		this.loadingPromotionInfo = true;
		await RepositoryFactory.get('repoPromoStatus')
			.getList()
			.then(({ data: data }) => {
				this.promotionStatusValues = [...data];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			})
			.finally(() => {
				this.loadingPromotionInfo = false;
			});
	}
}
</script>

<style scoped></style>
