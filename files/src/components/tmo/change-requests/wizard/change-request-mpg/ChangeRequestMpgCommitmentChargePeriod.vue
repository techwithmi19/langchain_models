<template>
	<div class="tmo-standard-price mt-8">
		<entity-banner
			class="mb-2"
			v-if="commitmentPeriodDuration"
			:banner-text="
				$t('app.notification.COMMITMENT_PERIOD_DURATION', {
					mpgName: !isModify ? mpgTermData?.mpgName : getMpgTermData.mpgName,
				})
			"
			:icon="globalIcons.label.alert"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		<template v-for="chargePeriod in chargePeriodDuration">
			<entity-banner
				:key="chargePeriod"
				class="mb-2"
				:banner-text="
					$t('app.notification.CHARGE_PERIOD_DURATION', {
						commitmentPeriod: chargePeriod,
						mpgName: !isModify ? mpgTermData?.mpgName : getMpgTermData.mpgName,
					})
				"
				:icon="globalIcons.label.alert"
				:icon-color="'#FF5260'"
				:banner-color="'#FFEAE9'"
				banner-width="100%"
			/>
		</template>
		<div v-if="actionOverride !== 'view'">
			<entity-data-table
				:entity-headers-name="entityHeaderName"
				:entities="entityList"
				:sub-items-headers="entitySubHeaderName"
				:show-expand="true"
				:search="search"
				:hide-column-filtering="true"
				:card-wrapper="false"
				:show-modify-action-for-sub-items="true"
				:show-sum-in-footer="true"
				:custom-fuse-options="customFuseOptions"
				:footer-sum-label="$t('app.label.tmo.MPG_TOTAL')"
				:sum-value="'mpgValue'"
				:hide-modify-actions="actionOverride === 'view'"
				:short-fall-charge="mpgTermData?.shortfallChargeSchedule?.id"
				@searchInput="handleSearchInput"
				@entityDataTableOptionsChange="expandRow({ value: true })"
				@initRemovalOfEntity="handleDeleteEntity"
				@initRemovalOfSubItemsEntity="handleDeleteEntity"
				@initEditOfSubItemsEntity="handleOpenDialog($event)"
				@initEditingOfEntity="handleOpenDialog($event)"
				@itemExpand="expandRow"
			>
				<template v-slot:tableHeader>
					<entity-creation-button
						:label="$t('app.buttonNames.tmo.ADD_NEW_MPG_PERIOD')"
						permission-type="ChangeRequest"
						icon-name="mdi-plus"
						text
						@click="handleOpenDialog($event)"
					/>
				</template>
			</entity-data-table>
		</div>
		<div v-else>
			<entity-list
				:entity-table-config-name="entityHeaderName"
				:entities="entityList"
				:sub-items-headers="entitySubHeaderName"
				:show-expand="true"
				:auto-inject-actions="false"
				:hide-modify-actions="true"
				:show-sum-in-footer="true"
				:footer-sum-label="$t('app.label.tmo.MPG_TOTAL')"
				:sum-value="'mpgValue'"
				:hide-column-filtering="true"
				:card-wrapper="false"
				:short-fall-charge="mpgTermData?.shortfallChargeSchedule?.id"
				hide-creation-button
			/>
		</div>
		<entity-dialog
			v-if="showPopup"
			v-model="showPopup"
			:title="computedTitle"
			content-class="px-5 pb-5"
			width="500"
			persistent
			@close="handleCloseDialog"
		>
			<entity-banner
				v-if="showDateValidation"
				:banner-text="$t('app.notification.END_DATE_VALIDATION')"
				:icon="globalIcons.label.alert"
				icon-color="#FFB02E"
				banner-color="#FFF4CC"
				banner-width="100%"
			/>
			<entity-form
				ref="form"
				details-fields-name="formChangeRequestCommitmentChargePeriod"
				:scenario="getCurrentScenario"
				:input-entity="entity"
				:action-override="actionOverrideForm"
				:dynamic-disabled-config="dynamicDisabledConfig"
				:dynamic-hide-config="dynamicHideConfig"
				:create-button-name="$t(`app.dynamic.buttonNames.Add`)"
				@entity-updated-field="handleEntityDelta"
				@actionDiscardCreateEditEntity="handleCloseDialog"
				@entityCreationDelegate="createCommitmentChargePeriod"
				@entitySavingDelegate="updateCommitmentChargePeriod"
			>
				<template
					v-slot:custom.mpgPeriod="{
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
						:value="simpleGetter('mpgPeriod', mpgPeriodList)"
						:items="mpgPeriodList"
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
						hide-details
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.chargePeriodFor="{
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
						:value="simpleGetter('chargePeriodFor', chargePeriodForList)"
						:items="chargePeriodForList"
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
						hide-details
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
			</entity-form>
		</entity-dialog>
		<entity-dialog
			v-if="deleteEntityDialogVisible"
			v-model="deleteEntityDialogVisible"
			width="440"
			:title="$t('app.label.tmo.DELETE_MPG_PERIOD', { mpgPeriod: deletedLabel })"
			@close="deleteEntityDialogVisible = false"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ `${$t('app.pricing.tmo.DELETE_MESSAGE')}` }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="error"
								@click="handleInitRemovalOfEntity"
							>
								{{ $t('app.dynamic.buttonNames.Delete') }}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="deleteEntityDialogVisible = false"
						>
							{{ $t('app.dynamic.buttonNames.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop, Watch } from 'vue-property-decorator';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntityCreationButton from '@/components/commons/EntityCreationButton.vue';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityFormActions from '@/components/commons/EntityFormActions.vue';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { PRICE_PLAN_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { PRICE_PLAN_TYPE, PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import { MPG_PERIOD_TYPE } from '@/utils/mixins/enums/tmo/mpg';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { namespace } from 'vuex-class';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import EntityList from '@/components/commons/EntityList.vue';
import { MpgDictionary } from '@/models/MpgDictionary.model';

const changeRequest = namespace('changeRequest');
const mpgData = namespace('mpg');
const pricePlans = namespace('pricePlans');
@Component({
	components: {
		EntityDataTable,
		EntityCreationButton,
		EntityDialog,
		EntityForm,
		EntityFormActions,
		EntityList,
		EntityReferenceFieldAutocomplete,
		EntityBanner,
	},
})
export default class ChangeRequestMpgCommitmentChargePeriod extends Vue {
	public showPopup = false;
	public deletedLabel: string = MPG_PERIOD_TYPE.COMMITMENT_PERIOD;
	public deleteEntityDialogVisible = false;
	public entity: any = {};
	public commitmentChargePeriodData: any = [];
	public search = '';
	public chargePeriodForList: any = [];
	public customFuseOptions = {
		threshold: 0,
	};
	public mpgPeriodList: any = [];
	public deletedCommitmentPeriod: any = [];
	public isDeleted = false;
	public showDateValidation = false;

	@Prop()
	public readonly mpgTermData!: any;

	@Prop({ type: Number })
	public readonly step!: number;

	@Prop()
	public readonly isModify!: boolean;

	@Prop()
	public readonly modifyData!: any;

	@Prop()
	public readonly entityHeaderName!: any;
	@Prop()
	public readonly entitySubHeaderName!: any;

	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	@mpgData.Getter
	public getDictionaries!: MpgDictionary;

	@pricePlans.Getter
	getPricePlanItems!: any;

	@mpgData.Getter
	public getMPGId!: MpgDictionary;

	get actionOverrideForm() {
		return isEmpty(this.entity) ? PRICE_PLAN_FORM_STATE.CREATE : PRICE_PLAN_FORM_STATE.EDIT;
	}

	get actionOverride() {
		if (!this.isModify) {
			return isEmpty(this.entity) ? PRICE_PLAN_FORM_STATE.CREATE : PRICE_PLAN_FORM_STATE.EDIT;
		} else {
			const selectedEntityStatus = this.modifyData?.status?.toUpperCase();

			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		}
	}

	get dynamicHideConfig() {
		return {
			['startDate']: () => {
				return this.isModify;
			},
			['endDate']: () => {
				return this.isModify;
			},
		};
	}
	get mpgValueData() {
		return !this.isModify ? this.mpgTermData : this.getMpgTermData;
	}

	get dynamicDisabledConfig() {
		const mpgValueData = !this.isModify ? this.mpgTermData : this.getMpgTermData;
		return {
			chargePeriodFor: (entity) =>
				isEmpty(this.entity) && entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD,
			mpgValue: (entity) =>
				(mpgValueData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.COMMITMENT_PERIOD &&
					entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.COMMITMENT_PERIOD) ||
				(mpgValueData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD &&
					entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD) ||
				mpgValueData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.BOTH,
			mpgPeriod: () => isEmpty(this.entity),
		};
	}
	get getMpgTermData(): any {
		return Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_TERMS))?.find(
			(el: any) =>
				moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
					moment(this.modifyData.validFrom).format(Formatters.DATE_FORMAT) &&
				this.modifyData?.id === el?.id
		);
	}

	get entityList() {
		if (this.mpgTermData?.shortFallChange && !this.commitmentChargePeriodData.length) return [];
		else if (this.commitmentChargePeriodData.length) return this.commitmentChargePeriodData;
		else {
			if (!this.isModify) {
				const existingMpg = this.getChangeSetPayloadByActionAndId(
					this.getMPGId,
					WIZARD_ACTIONS.UPSERT_MPG
				);
				return existingMpg?.commitments?.[0]?.entities ?? [];
			} else {
				return (
					this.modifyData?.entities?.map((el) => {
						return {
							...el,
							hideDeleteBtn: this.updateDeleteCommitment(el, el.endDate),
							hideEditBtn: moment(el.endDate)?.isBefore(this.modifyData.validFrom),
							subItems:
								el.subItems?.map((subItem) => {
									return {
										...subItem,
										hideDeleteBtn: moment(subItem.endDate)?.isBefore(this.modifyData.validFrom),
										hideEditBtn: moment(subItem.endDate)?.isBefore(this.modifyData.validFrom),
									};
								}) || [],
						};
					}) ?? []
				);
			}
		}
	}

	get computedTitle() {
		return this.entity?.hasOwnProperty('id')
			? this.$t('app.buttonNames.tmo.EDIT_MPG_PERIOD')
			: this.$t('app.buttonNames.tmo.ADD_NEW_MPG_PERIOD');
	}

	get commitmentPeriodDuration() {
		const newArray = this.isModify ? this.modifyData?.entities : this.entityList;
		const totalDuration = newArray?.reduce((accumulator, object) => {
			return accumulator + (object['duration'] ?? 0);
		}, 0);
		return this.isModify
			? this.modifyData?.status === PRICE_PLAN_STATUSES.NEW
				? this.getMpgTermData?.duration !== totalDuration
				: false
			: this.mpgTermData?.duration !== totalDuration;
	}

	get chargePeriodDuration() {
		const commitmentList = [];
		this.entityList?.map((entity: any) => {
			const totalDuration = entity?.subItems?.reduce((accumulator, object) => {
				return accumulator + (object['duration'] ?? 0);
			}, 0);
			if (totalDuration !== entity?.duration) commitmentList.push(entity['commitmentPeriodName']);
		});
		return commitmentList;
	}

	get getCurrentScenario() {
		return SCENARIO_KEYS_ENUM.MODIFY_ENTITY; // TODO: Change here to support modify entities once we have MPG modify support
	}
	get getFormatedModifyData() {
		return (
			this.modifyData?.entities?.map((el) => {
				return {
					...el,
					hideDeleteBtn: this.updateDeleteCommitment(el, el.endDate),
					hideEditBtn: moment(el.endDate)?.isBefore(this.modifyData.validFrom),
					subItems:
						el.subItems?.map((subItem) => {
							return {
								...subItem,
								hideDeleteBtn: moment(subItem.endDate)?.isBefore(this.modifyData.validFrom),
								hideEditBtn: moment(subItem.endDate)?.isBefore(this.modifyData.validFrom),
							};
						}) || [],
				};
			}) ?? []
		);
	}

	@Watch('step')
	onStepChanged(step: number, prevStep: number) {
		if (prevStep === 2 && !this.isModify) {
			this.saveMpgCommitmentChargePeriod();
		}
	}

	@Watch('modifyData')
	onModifyChanged(data: any, prevData: any) {
		if (data?.id !== prevData?.id) {
			this.commitmentChargePeriodData = this.getFormatedModifyData;
		}
	}

	handleOpenDialog(entity) {
		this.showDateValidation = false;
		this.showPopup = true;
		this.mpgPeriodList = [
			{
				id: MPG_PERIOD_TYPE.COMMITMENT_PERIOD,
				name: MPG_PERIOD_TYPE.COMMITMENT_PERIOD,
			},
			{
				id: MPG_PERIOD_TYPE.CHARGE_PERIOD,
				name: MPG_PERIOD_TYPE.CHARGE_PERIOD,
			},
		];
		if (entity) {
			this.entity = entity;
			this.mpgPeriodList[0].name = entity.commitmentPeriodName;
			this.entity.mpgPeriod = this.mpgPeriodList[0];
			if (entity?.commitmentId !== undefined) {
				this.mpgPeriodList[1].name = entity.chargePeriodName;
				this.entity.mpgPeriod = this.mpgPeriodList[1];
				this.entity.chargePeriodFor = {
					id: entity?.commitmentId,
					name: `${MPG_PERIOD_TYPE.COMMITMENT_PERIOD} ${entity?.commitmentId + 1}`,
				};
			}
		}
		const commitmentChargePeriodLength = this.commitmentChargePeriodData?.length;
		let commitmentChargePeriod;
		let existingMpg;
		if (!this.isModify) {
			existingMpg = this.getChangeSetPayloadByActionAndId(this.getMPGId, WIZARD_ACTIONS.UPSERT_MPG);
			commitmentChargePeriod = commitmentChargePeriodLength
				? this.commitmentChargePeriodData
				: existingMpg?.commitments?.[0]?.entities ?? [];
		} else {
			commitmentChargePeriod = this.getFormatedModifyData || [];
			if (!this.commitmentChargePeriodData?.length) {
				this.commitmentChargePeriodData = cloneDeep(this.getFormatedModifyData) || [];
			}
		}
		this.chargePeriodForList =
			commitmentChargePeriod?.map((data, index) => {
				return {
					id: index,
					name: data.commitmentPeriodName,
				};
			}) ?? [];

		if (
			!this.commitmentChargePeriodData?.length &&
			existingMpg?.commitments?.[0]?.entities &&
			!this.mpgTermData?.shortFallChange
		) {
			this.commitmentChargePeriodData = cloneDeep(existingMpg?.commitments?.[0]?.entities);
		}
	}

	handleCloseDialog() {
		this.showPopup = false;
		this.entity = {};
	}

	handleEntityDelta({ entity }) {
		this.showDateValidation = false;
		if (this.isModify) {
			if (entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.COMMITMENT_PERIOD && entity.duration) {
				if (isEmpty(this.entity)) {
					const lastCommitment = this.commitmentChargePeriodData.at(-1);
					this.$refs?.form?.simpleSetter(
						'startDate',
						this.commitmentChargePeriodData?.length
							? moment(lastCommitment?.endDate).add(1, 'days').format(Formatters.DATE_FORMAT)
							: this.getMpgTermData.startDate
					);
					this.$refs?.form?.simpleSetter(
						'endDate',
						this.commitmentChargePeriodData?.length
							? moment(lastCommitment?.endDate)
									.add(entity.duration, 'month')
									.format(Formatters.DATE_FORMAT)
							: moment(this.getMpgTermData.startDate)
									.add(entity.duration, 'month')
									.subtract(1, 'days')
									.format(Formatters.DATE_FORMAT)
					);
				} else {
					this.$refs?.form?.simpleSetter(
						'endDate',
						moment(entity?.startDate)
							.add(entity.duration, 'month')
							.subtract(1, 'days')
							.format(Formatters.DATE_FORMAT)
					);
				}
			}

			if (
				entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD &&
				entity?.duration &&
				entity?.chargePeriodFor
			) {
				if (isEmpty(this.entity)) {
					if (this.commitmentChargePeriodData[entity.chargePeriodFor?.id]?.subItems?.length) {
						const lastCommitment =
							this.commitmentChargePeriodData[entity?.chargePeriodFor?.id]?.subItems?.at(-1);
						this.$refs?.form?.simpleSetter(
							'startDate',
							moment(lastCommitment?.endDate).add(1, 'days').format(Formatters.DATE_FORMAT)
						);
						this.$refs?.form?.simpleSetter(
							'endDate',
							moment(lastCommitment?.endDate)
								.add(entity?.duration, 'month')
								.format(Formatters.DATE_FORMAT)
						);
					} else {
						const lastCommitment = this.commitmentChargePeriodData[entity.chargePeriodFor?.id];
						this.$refs?.form?.simpleSetter('startDate', lastCommitment?.startDate);
						this.$refs?.form?.simpleSetter(
							'endDate',
							moment(lastCommitment?.startDate)
								.add(entity?.duration, 'month')
								.subtract(1, 'days')
								.format(Formatters.DATE_FORMAT)
						);
					}
				} else {
					this.$refs?.form?.simpleSetter(
						'endDate',
						moment(entity?.startDate)
							.add(entity.duration, 'month')
							.subtract(1, 'days')
							.format(Formatters.DATE_FORMAT)
					);
				}
			}
		}
	}

	handleSearchInput(searchString) {
		this.search = searchString;
	}

	createCommitmentChargePeriod() {
		if (
			!this.commitmentChargePeriodData?.length &&
			!this.mpgTermData?.shortFallChange &&
			!this.isModify
		) {
			const existingMpg = this.getChangeSetPayloadByActionAndId(
				this.getMPGId,
				WIZARD_ACTIONS.UPSERT_MPG
			);
			const existingMpgData = existingMpg?.commitments?.[0]?.entities?.filter(
				(data) => !this.deletedCommitmentPeriod.includes(data.commitmentPeriodName)
			);
			this.commitmentChargePeriodData = cloneDeep(existingMpgData) ?? [];
		}
		if (this.isModify) {
			this.commitmentChargePeriodData = this.getFormatedModifyData ?? [];
		}

		let form: any = this.$refs?.form;
		let mpgValue;
		if (form?.entity?.hasOwnProperty('mpgValue')) mpgValue = parseFloat(form?.entity?.mpgValue);
		if (form?.entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.COMMITMENT_PERIOD) {
			let commitmentData: any = {};
			commitmentData.id = this.commitmentChargePeriodData?.length;
			commitmentData.commitmentPeriodName = `${MPG_PERIOD_TYPE.COMMITMENT_PERIOD} ${
				this.commitmentChargePeriodData?.length + 1
			}`;
			commitmentData.duration = form?.entity?.duration;
			commitmentData.mpgValue = mpgValue;
			commitmentData.subItems = [];

			if (this.isModify) {
				commitmentData.startDate = form?.entity?.startDate;
				commitmentData.endDate = form?.entity?.endDate;
			}

			this.deletedCommitmentPeriod = this.deletedCommitmentPeriod?.filter(
				(data) => data !== commitmentData.commitmentPeriodName
			);

			this.commitmentChargePeriodData.push(commitmentData);
		} else if (form?.entity?.mpgPeriod?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD) {
			const commitmentId = form?.entity?.chargePeriodFor?.id;
			let chargeData: any = {};
			chargeData.id = this.commitmentChargePeriodData[commitmentId].subItems.length;
			chargeData.commitmentId = commitmentId;
			chargeData.chargePeriodName = `${MPG_PERIOD_TYPE.CHARGE_PERIOD} ${
				this.commitmentChargePeriodData[commitmentId].subItems.length + 1
			}`;
			chargeData.duration = form?.entity?.duration;
			chargeData.mpgValue = mpgValue;

			if (this.isModify) {
				chargeData.startDate = form?.entity?.startDate;
				chargeData.endDate = form?.entity?.endDate;
			}

			this.commitmentChargePeriodData[commitmentId].subItems.push(chargeData);
			if (this.mpgValueData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD) {
				this.commitmentChargePeriodData[commitmentId].mpgValue = this.commitmentChargePeriodData[
					commitmentId
				].subItems.reduce((accumulator, object) => {
					return accumulator + (object['mpgValue'] ?? 0);
				}, 0);
			}
		}
		if (this.isModify) {
			this.updateTotal();
			this.$emit('updateModify', { entities: cloneDeep(this.commitmentChargePeriodData) });
		}
		this.expandRow({ value: true });
		this.showPopup = false;
	}
	updateDates() {
		const newData = this.commitmentChargePeriodData.map((data, index) => {
			let dataPeriod: any = data;
			let lastEndDate;
			if (index === 0) {
				lastEndDate = this.getMpgTermData.startDate;
			} else {
				lastEndDate = moment(this.commitmentChargePeriodData[index - 1]?.endDate)
					.add(1, 'days')
					.format(Formatters.DATE_FORMAT);
			}
			dataPeriod['startDate'] = lastEndDate;
			dataPeriod['endDate'] = moment(lastEndDate)
				.add(data.duration, 'month')
				.subtract(1, 'days')
				.format(Formatters.DATE_FORMAT);
			if (dataPeriod.subItems.length) {
				dataPeriod.subItems = dataPeriod.subItems?.map((item, subIndex) => {
					let subChanges = item;
					if (this.isModify) {
						let lastEndSubItem;
						if (subIndex === 0) {
							lastEndSubItem = dataPeriod.startDate;
						} else {
							lastEndSubItem = moment(dataPeriod.subItems[subIndex - 1]?.endDate)
								.add(1, 'days')
								.format(Formatters.DATE_FORMAT);
						}
						subChanges.startDate = lastEndSubItem;
						subChanges.endDate = moment(lastEndSubItem)
							.add(item?.duration, 'month')
							.subtract(1, 'days')
							.format(Formatters.DATE_FORMAT);
					}
					return subChanges;
				});
			}
			return dataPeriod;
		});
		this.commitmentChargePeriodData = [];
		this.commitmentChargePeriodData = cloneDeep(newData);
	}
	updateDeleteCommitment(item, endDate) {
		return item.subItems?.length
			? item.subItems.some((subItem) =>
					moment(subItem.endDate)?.isBefore(this.modifyData.validFrom)
			  ) || moment(endDate)?.isBefore(this.modifyData.validFrom)
			: moment(endDate)?.isBefore(this.modifyData.validFrom);
	}
	updateCommitmentChargePeriod() {
		let form: any = this.$refs?.form;
		if (
			this.modifyData?.validFrom &&
			moment(form.entity.endDate)?.isBefore(this.modifyData.validFrom)
		) {
			this.showDateValidation = true;
			return false;
		}
		let mpgValue;
		if (form?.entity?.hasOwnProperty('mpgValue'))
			mpgValue = !isNaN(parseFloat(form?.entity?.mpgValue))
				? parseFloat(form?.entity?.mpgValue)
				: null;
		if (this.entity?.commitmentId === undefined) {
			const newData: any = cloneDeep(
				this.commitmentChargePeriodData.map((data, index) => {
					if (data.commitmentPeriodName === this.entity.commitmentPeriodName) {
						if (this.isModify) {
							return {
								...data,
								hideDeleteBtn: this.updateDeleteCommitment(data, form?.entity?.endDate),
								hideEditBtn: moment(data.endDate)?.isBefore(this.modifyData.validFrom),
								duration: form?.entity?.duration,
								mpgValue: mpgValue,
								startDate: form?.entity?.startDate,
								endDate: form?.entity?.endDate,
							};
						} else {
							return {
								...data,
								duration: form?.entity?.duration,
								mpgValue: mpgValue,
							};
						}
					}
					return data;
				})
			);
			this.commitmentChargePeriodData = cloneDeep(newData);
		} else {
			const subItemsArray: any = this.commitmentChargePeriodData[
				this.entity?.commitmentId
			]?.subItems?.map((data, index) => {
				if (data.chargePeriodName === this.entity.chargePeriodName) {
					if (this.isModify) {
						return {
							...data,
							hideDeleteBtn: moment(form?.entity?.endDate)?.isBefore(this.modifyData.validFrom),
							hideEditBtn: moment(form?.entity?.endDate)?.isBefore(this.modifyData.validFrom),
							duration: form?.entity?.duration,
							mpgValue: mpgValue,
							startDate: form?.entity?.startDate,
							endDate: form?.entity?.endDate,
						};
					} else {
						return {
							...data,
							duration: form?.entity?.duration,
							mpgValue: mpgValue,
						};
					}
				}
				return data;
			});

			const newCommitmentArray = cloneDeep(
				this.commitmentChargePeriodData.map((el, index) => {
					if (index === this.entity?.commitmentId) {
						const mpgValue =
							this.mpgValueData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD
								? subItemsArray?.reduce((accumulator, object) => {
										return accumulator + (object['mpgValue'] ?? 0);
								  }, 0) || null
								: el.mpgValue;
						if (this.isModify) {
							const newSubItems = { ...el, subItems: subItemsArray };

							return {
								...el,
								hideDeleteBtn: this.updateDeleteCommitment(newSubItems, el.endDate),
								hideEditBtn: moment(el.endDate)?.isBefore(this.modifyData.validFrom),
								mpgValue: mpgValue,
								subItems: subItemsArray,
							};
						}
						return {
							...el,
							mpgValue: mpgValue,
							subItems: subItemsArray,
						};
					}
					return el;
				})
			);

			this.commitmentChargePeriodData = cloneDeep(newCommitmentArray);
		}
		this.entity = {};
		this.showPopup = false;
		if (this.isModify) {
			this.updateDates();
			this.updateTotal();
			this.$emit('updateModify', { entities: cloneDeep(this.commitmentChargePeriodData) });
		}
	}
	updateTotal() {
		let total = 0;
		if (this.getMpgTermData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD) {
			this.commitmentChargePeriodData?.map((item) => {
				total =
					total +
					item.subItems?.reduce((accumulator, object) => {
						return accumulator + (object['mpgValue'] ?? 0);
					}, 0);
			});
		} else {
			total = this.commitmentChargePeriodData?.reduce((accumulator, object) => {
				return accumulator + (object['mpgValue'] ?? 0);
			}, 0);
		}
		this.$store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.MPG_TERMS,
			payload: { ...this.getMpgTermData, total: total },
		});
	}

	async saveMpgCommitmentChargePeriod() {
		const existingMpg = cloneDeep(
			this.getChangeSetPayloadByActionAndId(this.getMPGId, WIZARD_ACTIONS.UPSERT_MPG)
		);
		if (
			(!isEmpty(existingMpg) && this.commitmentChargePeriodData?.length) ||
			this.mpgTermData?.shortFallChange ||
			this.isDeleted
		) {
			let total = 0;
			if (this.mpgTermData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD) {
				this.commitmentChargePeriodData?.map((item) => {
					total =
						total +
						item.subItems?.reduce((accumulator, object) => {
							return accumulator + (object['mpgValue'] ?? 0);
						}, 0);
				});
			} else {
				total = this.commitmentChargePeriodData?.reduce((accumulator, object) => {
					return accumulator + (object['mpgValue'] ?? 0);
				}, 0);
			}
			if (existingMpg?.mpgTerms?.[0]) {
				existingMpg.mpgTerms[0].total = total;
			}
			const entities =
				this.mpgTermData?.shortFallChange && !this.commitmentChargePeriodData.length
					? []
					: this.commitmentChargePeriodData;

			const payload = {
				...existingMpg,
				commitments: [{ entities: entities }],
			};
			this.$emit('mpgCommitmentData', total);
			this.commitmentChargePeriodData = [];
			await this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_MPG,
				payload,
			});
		}
	}

	handleDeleteEntity(entity) {
		this.entity = entity;
		this.deleteEntityDialogVisible = true;
		this.deletedLabel =
			entity?.commitmentId !== undefined
				? MPG_PERIOD_TYPE.CHARGE_PERIOD
				: MPG_PERIOD_TYPE.COMMITMENT_PERIOD;

		if (!this.isModify) {
			const existingMpg = this.getChangeSetPayloadByActionAndId(
				this.getMPGId,
				WIZARD_ACTIONS.UPSERT_MPG
			);
			const commitmentChargePeriod = this.commitmentChargePeriodData?.length
				? this.commitmentChargePeriodData
				: existingMpg?.commitments?.[0]?.entities;
			if (!this.commitmentChargePeriodData?.length) {
				this.commitmentChargePeriodData = cloneDeep(commitmentChargePeriod);
			}
		}
	}
	handleInitRemovalOfEntity() {
		const commitmentId = this.entity?.commitmentId;
		if (commitmentId !== undefined) {
			const subItems = this.commitmentChargePeriodData[commitmentId]?.subItems?.filter(
				(data) => data?.chargePeriodName !== this.entity?.chargePeriodName
			);
			let newSubItems = subItems?.map((data, index) => {
				return {
					...data,
					id: index,
					chargePeriodName: `${MPG_PERIOD_TYPE.CHARGE_PERIOD} ${index + 1}`,
				};
			});

			const newCommitmentArray: any = cloneDeep(
				this.commitmentChargePeriodData.map((el, index) => {
					if (index === commitmentId) {
						return {
							...el,
							mpgValue:
								this.mpgValueData?.shortfallChargeSchedule?.id === MPG_PERIOD_TYPE.CHARGE_PERIOD
									? newSubItems?.reduce((accumulator, object) => {
											return accumulator + (object['mpgValue'] ?? 0);
									  }, 0) ?? null
									: el.mpgValue,
							subItems: newSubItems,
						};
					}
					return el;
				})
			);
			this.commitmentChargePeriodData = cloneDeep(newCommitmentArray);
		} else {
			if (this.commitmentChargePeriodData?.length === 1) {
				this.deletedCommitmentPeriod = [];
			} else {
				this.deletedCommitmentPeriod.push(this.entity.commitmentPeriodName);
			}
			this.commitmentChargePeriodData = this.commitmentChargePeriodData?.filter(
				(data) => data.commitmentPeriodName !== this.entity.commitmentPeriodName
			);
			const newCommitArray = this.commitmentChargePeriodData?.map((data, index) => {
				return {
					...data,
					id: (data.id = index),
					commitmentPeriodName: (data.commitmentPeriodName = `${
						MPG_PERIOD_TYPE.COMMITMENT_PERIOD
					} ${index + 1}`),
					subItems: data.subItems?.map((item, subIndex) => {
						return {
							...item,
							commitmentId: index,
						};
					}),
				};
			});
			this.commitmentChargePeriodData = cloneDeep(newCommitArray);
		}
		if (!this.isModify) {
			const existingMpg = cloneDeep(
				this.getChangeSetPayloadByActionAndId(this.getMPGId, WIZARD_ACTIONS.UPSERT_MPG)
			);
			const entities = cloneDeep(this.commitmentChargePeriodData);
			const payload = {
				...existingMpg,
				commitments: [{ entities: entities }],
			};
			this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_MPG,
				payload,
			});
		} else {
			this.updateDates();
			this.updateTotal();
			this.$emit('updateModify', { entities: cloneDeep(this.commitmentChargePeriodData) });
		}
		this.entity = {};
		this.deleteEntityDialogVisible = false;
		this.isDeleted = true;
	}
	public expandRow(event) {
		if (event?.value) {
			this.$nextTick((_) => {
				const nodeList = document?.querySelectorAll('.table-business-cell-chargePeriodName');
				const actionWidth = document.querySelector('.v-data-table__expanded__row .text-right')?.[
					'offsetWidth'
				];

				let expandArrowWidth = 0;
				const expandArrowNodeList = document.querySelectorAll('.text-start');
				for (let j = 0; j < expandArrowNodeList.length && expandArrowWidth === 0; j++) {
					expandArrowWidth = expandArrowNodeList[j]?.['offsetWidth'];
				}

				let commitmentPeriodWidth = 0;
				const commitmentPeriodNodeList = document.querySelectorAll(
					'.table-business-cell-commitmentPeriodName'
				);
				for (let i = 0; i < commitmentPeriodNodeList.length && commitmentPeriodWidth === 0; i++) {
					commitmentPeriodWidth = commitmentPeriodNodeList[i]?.['offsetWidth'];
				}

				for (let i = 0; i < nodeList.length; i++) {
					document
						?.querySelectorAll('.table-business-cell-chargePeriodName')
						[i]?.setAttribute('style', `width:${expandArrowWidth + commitmentPeriodWidth}px`);
					document
						?.querySelectorAll(
							'.v-data-table__expanded__content .modifySubItems .fixed-table .v-data-table__wrapper table tbody .text-right'
						)
						[i]?.setAttribute('style', `width:${actionWidth}px`);
				}
			});
		}
	}
}
</script>
