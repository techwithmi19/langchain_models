<template>
	<div v-if="!loading">
		<entity-banner
			class="mb-2"
			v-if="checkPrimaryPartnerExist"
			:banner-text="$t('app.notification.PRIMARY_PARTNER_QR_LIST_ALERT')"
			:icon="globalIcons.label.alert"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		<entity-banner
			class="mb-2"
			v-if="checkAssociatedPartnerExist"
			:banner-text="$t('app.notification.ASSOCIATED_PARTNER_QR_LIST_ALERT')"
			:icon="globalIcons.label.alert"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		<entity-list
			ref="list"
			:entity-table-config-name="headerConfiguration"
			:entities="qualifyingRevenueList"
			:hide-creation-button="true"
			@initEditEntity="handleOpenDialogEdit"
			@entityDeleteDelegate="handleDelete"
			:delete-custom-message="$t('app.notification.DISCARD_QR')"
			@initRollbackOfEntity="showEntityRevertDialog"
			:permission-type="'QR'"
			@entityDataTableRowSelected="handleSelectedRows"
			@filteredData="getFilteredData"
			:show-select="isNewStatus || !modifyData"
			:disable-edit="isITAPartner"
			:item-no-edit="!isNewStatus"
			:item-no-delete="!isNewStatus"
		>
			<template v-slot:customTableHeader>
				<entity-secure-button
					v-if="isHideButtonNewQr"
					text
					color="primary"
					icon-size="16"
					:label="$t('app.buttonNames.tmo.ADD_NEW_QR')"
					:icon-embedded="globalIcons.actions.add"
					content-class="ml-2"
					@click="handleOpenDialogCreate"
				/>
				<v-badge
					:value="showBadge"
					overlap
					color="#0068ff"
					dot
					offset-x="-23"
					offset-y="-1"
					style="z-index: 1"
				/>
				<entity-secure-button
					text
					color="primary"
					icon-size="16"
					:label="$t('app.buttonNames.tmo.KEEP_FILTER_ONLY')"
					:icon-embedded="globalIcons.actions.filterOutline"
					:disabled="!isNewStatus"
					content-class="ml-2"
					@click="showFilter"
				/>
				<entity-form-field
					filled
					rounded
					dense
					style="padding-top: 5px"
					input-class="tmo-generic-price-component__radio"
					:form-field="{
						value: 'hideRemoved',
						text: 'Hide Removed',
						type: 'switch-input',
					}"
					:disabled="showHideRemoved || !isNewStatus"
					@change="hideRemoved($event)"
				/>
				<entity-secure-button
					text
					color="error"
					icon-size="16"
					:disabled="getDeletedRows || !isNewStatus"
					:label="$t('app.buttonNames.tmo.DELETE_WITH_COUNT', { count: getDeleteCount })"
					:icon-embedded="globalIcons.actions.delete"
					content-class="ml-2"
					@click="openDialog('delete')"
				/>
				<entity-secure-button
					text
					color="primary"
					icon-size="16"
					:disabled="getRevertedRows || !isNewStatus"
					:label="$t('app.buttonNames.tmo.REVERT_WITH_COUNT', { count: getRevertCount })"
					:icon-embedded="globalIcons.actions.refresh"
					content-class="ml-2"
					@click="openDialog('revert')"
				/>
			</template>
			<template v-slot:entity-form="{ formEntity }">
				<entity-form
					v-if="!formLoading"
					ref="form"
					:details-fields-name="editFormConfiguration"
					:input-entity="entity"
					:create-button-name="$t(`app.dynamic.buttonNames.Add`)"
					:action-override="'edit'"
					@entitySavingDelegate="updateQrType"
					@actionDiscardCreateEditEntity="updateQrType"
				>
					<template
						v-slot:custom.plansNames="{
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
							:value="simpleGetter('plansNames')"
							:items="plansNamesListFilter"
							:label="label"
							:disabled="disabled"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							:select-all-action="true"
							multiple
							hide-refresh
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>
					<template
						v-slot:custom.ciscoRatePlan="{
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
							:value="simpleGetter('ciscoRatePlan')"
							:items="ciscoRatePlanList"
							:label="label"
							:disabled="disabled"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							:select-all-action="true"
							hide-refresh
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>
				</entity-form>
				<tmo-loader v-else :loading="formLoading" bigger></tmo-loader>
			</template>
		</entity-list>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="entity"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.REVERT_QR')"
			:custom-delete-button-label="$t('app.label.DISCARD')"
			@disapprove-deletion="closeEntityRevertDialog"
			@entityDeleteDelegate="rollbackChanges"
		/>
		<entity-dialog
			v-if="showDialog"
			v-model="showDialog"
			width="440"
			:title="isDeleted ? $t('app.label.tmo.DELETE_MPG_QR') : $t('app.label.tmo.REVERT_MPG_QR')"
			@close="cancel"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{
							isDeleted
								? $t('app.notification.BULK_DELETE_QR')
								: $t('app.notification.BULK_REVERT_QR', { revertType: revertType })
						}}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="primary"
								@click="handleDeleteRevertAll"
							>
								{{
									isDeleted ? $t('app.buttonNames.tmo.DELETE') : $t('app.buttonNames.tmo.REVERT')
								}}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="cancel()"
						>
							{{ $t('app.buttonNames.tmo.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
		<entity-dialog
			v-if="showKeepFilteredDialog"
			v-model="showKeepFilteredDialog"
			width="440"
			:title="$t('app.label.tmo.KEEP_FILTER_QR')"
			@close="cancel"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ $t('app.notification.KEEP_FILTERED_ONLY') }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="primary"
								@click="handleFilter"
							>
								{{ $t('app.buttonNames.tmo.KEEP_FILTER_ONLY') }}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="cancel()"
						>
							{{ $t('app.buttonNames.tmo.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
		<entity-dialog
			v-if="showAddDialog"
			v-model="showAddDialog"
			:title="$t('app.label.tmo.ADD_NEW_QR')"
			content-class="px-5 pb-5"
			width="500"
			persistent
			@close="cancel"
		>
			<entity-form
				v-if="!formLoading"
				ref="formCreate"
				:details-fields-name="formConfiguration"
				:scenario="getCurrentScenario"
				:input-entity="entity"
				:action-override="actionOverrideForm"
				:create-button-name="$t(`app.dynamic.buttonNames.Add`)"
				@entityCreationDelegate="addNewQr"
				@actionDiscardCreateEditEntity="cancel"
				@entity-updated-field="handleEntityUpdatedField"
			>
				<template
					v-slot:custom.partner.name="{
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
						:value="simpleGetter('partner.name')"
						:items="partnerNameList"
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
				<template
					v-slot:custom.qr.name="{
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
						:value="simpleGetter('qr.name')"
						:items="QRList"
						:label="label"
						:disabled="disabled || !QRList.length"
						:loading="createModalLoaders.qrLoading"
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
				<template
					v-slot:custom.brand="{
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
						:value="simpleGetter('brand')"
						:items="brandList"
						:label="label"
						:disabled="disabled || !brandList.length"
						:loading="createModalLoaders.brandsLoading"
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
				<template
					v-slot:custom.plansNames="{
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
						:value="simpleGetter('plansNames')"
						:items="plansNamesListFilter"
						:label="label"
						:disabled="disabled || !plansNamesList.length"
						:loading="createModalLoaders.ppLoading"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:select-all-action="true"
						multiple
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.ciscoRatePlan="{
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
						:value="simpleGetter('ciscoRatePlan')"
						:items="ciscoRatePlanList"
						:label="label"
						:disabled="disabled || !ciscoRatePlanList.length"
						:loading="createModalLoaders.ppLoading"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:select-all-action="true"
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
			</entity-form>
			<tmo-loader v-else :loading="formLoading" bigger></tmo-loader>
		</entity-dialog>
	</div>
	<tmo-loader v-else :loading="loading" bigger></tmo-loader>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import EntityList from '@/components/commons/EntityList.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import EntityFormField from '@/components/commons/EntityFormField.vue';

import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { cloneDeep, isEmpty } from 'lodash-es';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { MPG_QR, MPG_QR_DELETE_MSG, MPG_QR_EVENT } from '@/utils/mixins/enums/tmo/mpg';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import { MpgDictionary } from '@/models/MpgDictionary.model';
import { TimelineItem } from '@/models/TimelineItem.model';
import { MpgChangeSet } from '@/models/MpgChangeSet.model';
import { MpgQrList, MpgQrRow } from '@/models/MpgQrModels.model';
import { SimpleObject } from '@/models/SimpleObject.model';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_FORM_STATE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { QR_TYPE } from '@/utils/mixins/enums/tmo/common-constants';

const changeRequest = namespace('changeRequest');
const mpgData = namespace('mpg');
const pricePlans = namespace('pricePlans');
const offerings = namespace('offerings');

@Component({
	components: {
		EntityList,
		EntityForm,
		EntityReferenceFieldAutocomplete,
		EntityDelete,
		EntityBanner,
		EntityDialog,
		EntitySecureButton,
		EntityFormField,
		TmoLoader,
	},
})
export default class ChangeRequestMpgQualifyingRevenue extends Vue {
	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	getCurrentPartner!: any;

	@changeRequest.Getter
	getActionsByName!: any;

	@changeRequest.Getter
	getChangeRequest!: any;

	@mpgData.Getter
	public getDictionaries!: MpgDictionary;

	@mpgData.Getter
	public getMPGId!: string;

	@offerings.Getter
	public getOfferings!: any;

	@pricePlans.Getter
	getPricePlanItems!: any;

	@pricePlans.Getter
	getPricePlanSelectedItem!: any;

	@Prop({ type: Number })
	public readonly step!: number;

	@Prop({ type: Object })
	public readonly modifyData!: TimelineItem;

	public qualifyingRevenueList: MpgQrRow[] = [];
	public plansNamesList: (SimpleObject | undefined)[] = [];
	public ciscoRatePlanList: (SimpleObject | undefined)[] = [];
	public partnerNameList: (SimpleObject | undefined)[] = [];
	public QRList: (SimpleObject | undefined)[] = [];
	public brandList: (SimpleObject | undefined)[] = [];
	public entity: MpgQrRow = {};
	public entityRevertDialog = false;
	public plansNamesListFilter: (SimpleObject | undefined)[] = [];
	public loading = false;
	public formLoading = false;
	public createModalLoaders = { qrLoading: false, ppLoading: false, brandsLoading: false };
	public existingMpg: MpgChangeSet = {};
	public selectedRows: MpgQrRow[] = [];
	public showDialog = false;
	public showAddDialog = false;
	public isDeleted = false;
	public revertType = '';
	public showBadge = false;
	public showKeepFilteredDialog = false;
	public filteredData = [];
	public allTlosApi: any = [];
	public allPricePlansFromApi: any = [];

	@Watch('step')
	async onStepChanged(step: number) {
		this.loading = true;
		this.existingMpg = cloneDeep(
			this.getChangeSetPayloadByActionAndId(this.getMPGId, WIZARD_ACTIONS.UPSERT_MPG) ?? {}
		);

		if (step === 3 && this.modifyData?.status === PRICE_PLAN_STATUSES.NEW) {
			// Create path
			this.loadMpgDataForModification();
		} else if (step === 3) {
			// View path
			this.getQualifyingRevenueList();
		}
	}

	@Watch('modifyData')
	onModifyChanged(data, prevData) {
		this.loading = true;
		this.qualifyingRevenueList = [];
		if (data.status !== PRICE_PLAN_STATUSES.NEW) {
			this.getQualifyingRevenueList();
		} else {
			this.loadMpgDataForModification();
		}
	}

	get checkAssociatedPartnerExist() {
		return (
			this.qualifyingRevenueList.length &&
			this.qualifyingRevenueList.filter((row) => row.type === MPG_QR.ASSOCIATED)?.length &&
			this.qualifyingRevenueList
				?.filter((row) => row.type === MPG_QR.ASSOCIATED)
				?.every((row) => row.deleted)
		);
	}
	get checkPrimaryPartnerExist() {
		return (
			this.qualifyingRevenueList.length &&
			this.qualifyingRevenueList.filter((row) => row.type === MPG_QR.PRIMARY)?.length &&
			this.qualifyingRevenueList
				?.filter((row) => row.type === MPG_QR.PRIMARY)
				?.every((row) => row.deleted)
		);
	}

	get getDeleteCount() {
		return this.selectedRows?.filter((row) => !row.deleted)?.length;
	}

	get getRevertCount() {
		const count = this.selectedRows?.filter((row) => row.deleted)?.length;
		return count ? `(${count})` : 'All';
	}

	get getDeletedRows() {
		return this.selectedRows.every((row) => row.deleted);
	}

	get getRevertedRows() {
		return this.qualifyingRevenueList.every((row) => !row.deleted);
	}

	get isITAPartner() {
		const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner || false;
	}

	get isHideButtonNewQr() {
		return !!this.modifyData && this.modifyData?.status === PRICE_PLAN_STATUSES.NEW;
	}

	get isNewStatus() {
		return !this.modifyData || this.modifyData?.status === PRICE_PLAN_STATUSES.NEW;
	}

	get getCurrentScenario() {
		return SCENARIO_KEYS_ENUM.MODIFY_ENTITY; // Only used in Add new QR modal, which only shows up in modify mode
	}

	get actionOverrideForm() {
		return PRICE_PLAN_FORM_STATE.CREATE;
	}

	get getMpgTermData(): any {
		return Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_TERMS))?.find(
			(el: any) =>
				moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
				moment(this.modifyData.validFrom).format(Formatters.DATE_FORMAT)
		);
	}

	get showHideRemoved() {
		return !this.qualifyingRevenueList?.filter((qr) => qr.deleted).length;
	}

	get isIotcc() {
		return this.getCurrentPartner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC;
	}
	get headerConfiguration() {
		return this.isIotcc
			? 'headerChangeRequestQualifyingRevenueForIotcc'
			: 'headerChangeRequestQualifyingRevenue';
	}
	get formConfiguration() {
		return this.isIotcc
			? 'formChangeRequestQualifyingRevenueIotccCreate'
			: 'formChangeRequestQualifyingRevenueCreate';
	}

	get editFormConfiguration() {
		return this.isIotcc
			? 'formChangeRequestQualifyingRevenueIotcc'
			: 'formChangeRequestQualifyingRevenue';
	}
	get currentPartner() {
		return cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
	}

	async mounted() {
		if (this.isIotcc) {
			const { data: pricePlanList } = await RepositoryFactory.get(
				'repoMpgDictionaries'
			).getPricePlanByPartnerId(this.currentPartner?.id);
			if (pricePlanList?.length) {
				pricePlanList?.map((pricePlan) => {
					if (!this.plansNamesList?.filter((plan) => plan?.id == pricePlan.id)?.length) {
						this.plansNamesList.push(pricePlan);
					}
				});
			}
			this.plansNamesList.push({ id: MPG_QR.ALL, name: MPG_QR.ALL });
		}
	}

	async loadMpgDataForModification() {
		if (!this.qualifyingRevenueList.length) {
			let qrList;
			if (!this.modifyData) {
				qrList = this.existingMpg?.qrList?.[0]?.entities;
			} else {
				qrList = this.getPricePlanSelectedItem?.entities;
			}
			if (qrList) {
				this.qualifyingRevenueList = [...qrList];
			} else {
				await this.getQualifyingRevenueList();
			}
		}
		this.checkAssociatedPartnerQrList();
	}

	async getQualifyingRevenueList() {
		if (!this.modifyData?.entities) {
			let associatedPartnerIds;
			if (!this.modifyData) {
				associatedPartnerIds = this.existingMpg?.mpgTerms?.[0].associatedPartners
					?.map((partner) => partner.id)
					.join(',');
			} else {
				associatedPartnerIds = this.getMpgTermData?.associatedPartners
					?.map((partner) => partner.id)
					.join(',');
			}
			if (this.existingMpg?.qrList?.[0].entities?.length) {
				this.qualifyingRevenueList = cloneDeep(this.existingMpg.qrList[0].entities);
				let ids: any = this.existingMpg?.mpgTerms?.[0]?.associatedPartners;
				associatedPartnerIds = ids
					?.filter((el) => {
						return !this.existingMpg.qrList[0].entities
							.map((qr) => qr?.partner?.id)
							?.includes(el.id);
					})
					.map((partner) => partner.id)
					.join(',');

				if (!isEmpty(associatedPartnerIds)) {
					await this.fetchAssociatedPartnerQr(associatedPartnerIds);
				}
			} else {
				this.qualifyingRevenueList = [];
				await this.fetchPrimaryPartnerQr();
				if (!isEmpty(associatedPartnerIds)) {
					await this.fetchAssociatedPartnerQr(associatedPartnerIds);
				}
			}
		} else {
			this.qualifyingRevenueList = cloneDeep(this.modifyData?.entities) ?? [];
		}

		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
		this.loading = false;
	}

	public async handleOpenDialogEdit(entity: MpgQrRow) {
		this.plansNamesList = [];
		this.ciscoRatePlanList = [];
		this.formLoading = true;
		if (!this.allTlosApi.length) {
			await this.getOfferings?.forEach(async (el) => {
				await RepositoryFactory.get('repoTopLevelOffering')
					.get(el.id)
					.then(({ data: offering }) => {
						this.allTlosApi.push({ ...el, ...offering });
					});
			});
		}
		if (!this.allPricePlansFromApi.length && this.getCurrentPartner?.id) {
			const { data: allPricePlans } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getTloPricePlan(this.getCurrentPartner?.id);

			this.allPricePlansFromApi = allPricePlans;
		}

		const brand = this.brandList.find((el) => el?.name === entity?.brand) || {
			id: entity.brand,
			name: entity.brand,
		};
		if (!entity.type) {
			entity.type = this.getEntityType(entity);
		}
		if (this.isIotcc) {
			await this.fetchCiscoRatePlan(entity?.partner?.id);
		} else {
			await this.fetchPricePlanData(entity);
		}

		this.entity = entity;
		if (entity.brand && brand.id !== MPG_QR.ALL) {
			this.plansNamesListFilter = await this.setFilterPricePlans({ ...entity, brand: brand });
		} else {
			this.plansNamesListFilter = this.plansNamesList;
		}
		this.formLoading = false;
	}

	private getEntityType(entity: MpgQrRow) {
		const currentPartner = cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
		const associatedPartners = cloneDeep(this.getMpgTermData?.associatedPartners) ?? [];

		const partnerNameList = [
			{ id: currentPartner.id, name: currentPartner.name },
			...associatedPartners,
		];

		let type = '';
		partnerNameList.findIndex((name) => name?.id === entity?.partner?.id) === 0
			? (type = MPG_QR.PRIMARY)
			: (type = MPG_QR.ASSOCIATED);

		return type;
	}

	async fetchPricePlanData(entity) {
		this.plansNamesList = [];
		if (entity.type === MPG_QR.PRIMARY) {
			const pricePlanList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);
			pricePlanList?.map((pricePlan) => {
				const obj = { id: pricePlan?.tariffId?.toString() ?? pricePlan.id, name: pricePlan.name };
				this.plansNamesList.push(obj);
			});
		}

		if (
			(!isEmpty(this.getCurrentPartner) && entity.type === MPG_QR.PRIMARY) ||
			entity.type === MPG_QR.ASSOCIATED
		) {
			let partnerId;
			if (!this.modifyData) {
				const index = this.qualifyingRevenueList?.findIndex((row) => row.id === entity?.id);
				partnerId = this.qualifyingRevenueList?.[index]?.partner?.id;
			} else {
				partnerId = entity.partner?.id ?? entity.partner?.name?.id;
			}

			if (!partnerId) {
				this.createModalLoaders.ppLoading = false;
				return;
			}

			const { data: pricePlanList } = await RepositoryFactory.get(
				'repoMpgDictionaries'
			).getPricePlanByPartnerId(partnerId);
			if (pricePlanList?.length) {
				pricePlanList?.map((pricePlan) => {
					if (!this.plansNamesList?.filter((plan) => plan?.id == pricePlan.id)?.length) {
						this.plansNamesList.push(pricePlan);
					}
				});
			}
		}

		if (entity?.plansNames?.[0]?.id?.toLowerCase() === MPG_QR.ALL.toLowerCase()) {
			entity.plansNames = this.plansNamesList;
		} else {
			entity.plansNames = entity?.plansNames?.filter(
				(plan) =>
					this.plansNamesList?.filter((item) => item?.id === plan.id && item?.name === plan.name)
						?.length
			);
		}
		this.createModalLoaders.ppLoading = false;
	}

	public async handleOpenDialogCreate() {
		this.showAddDialog = true;
		this.formLoading = true;
		this.partnerNameList = [];

		await this.getOfferings?.forEach((el) => {
			RepositoryFactory.get('repoTopLevelOffering')
				.get(el.id)
				.then(({ data: offering }) => {
					this.allTlosApi.push({ ...el, ...offering });
				});
		});

		const currentPartner = cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);

		const { data: allPricePlans } = await RepositoryFactory.get(
			'repoPricePlanList'
		).getTloPricePlan(this.getCurrentPartner?.id);

		this.allPricePlansFromApi = allPricePlans;

		const associatedPartners = this.modifyData
			? cloneDeep(this.getMpgTermData?.associatedPartners) ?? []
			: this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_MPG)?.find(
					(el) => el.id === this.getMPGId
			  ).mpgTerms[0]?.associatedPartners ?? [];
		this.partnerNameList = [
			{ id: currentPartner.id, name: currentPartner.name },
			...associatedPartners,
		];
		this.plansNamesListFilter = this.plansNamesList;
		this.formLoading = false;
	}
	public async handleEntityUpdatedField({ entity, formFieldValue }) {
		if (formFieldValue === 'partner.name') {
			let type = '';
			this.partnerNameList.findIndex((name) => name?.id === entity?.partner?.name?.id) === 0
				? (type = MPG_QR.PRIMARY)
				: (type = MPG_QR.ASSOCIATED);

			Object.keys(this.createModalLoaders).forEach((key) => (this.createModalLoaders[key] = true));
			this.QRList = [];
			this.brandList = [];
			this.plansNamesList = [];

			if (type === MPG_QR.PRIMARY) {
				await this.fetchPrimaryPartnerQr(false);
			} else {
				await this.fetchAssociatedPartnerQr([entity.partner?.name?.id], false);
			}

			if (this.isIotcc) {
				await this.fetchCiscoRatePlan(entity.partner.name.id);
				this.createModalLoaders.ppLoading = false;
			} else {
				await this.fetchPricePlanData({ ...entity, type });

				this.brandList = [{ id: MPG_QR.ALL, name: MPG_QR.ALL }, ...this.brandList];
			}
		}

		if (formFieldValue === 'brand') {
			this.$refs?.formCreate?.simpleSetter('plansNames', null);

			if (entity?.brand && entity?.brand?.id !== MPG_QR.ALL) {
				this.plansNamesListFilter = this.setFilterPricePlans(entity);
			} else {
				this.plansNamesListFilter = this.plansNamesList;
			}
		}
	}

	public setFilterPricePlans(entity) {
		let tlosIds = this.allTlosApi?.filter((el) => el.brand === entity.brand?.id).map((el) => el.id);
		tlosIds = [
			...tlosIds,
			...this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR)
				.filter((item) => {
					return (
						item?.offeringCharacteristic?.name === 'Brand' &&
						item.defaultTextValue === entity.brand.id
					);
				})
				.map((el) => el.parentId),
		];
		const pricePlans = [
			...this.allPricePlansFromApi,
			...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN),
		]
			.filter((el) => {
				const tlos = el.tloNames?.find((tlo) => tlosIds.includes(tlo.id));
				const tlosApi = el.tloOffers?.find((tlo) => tlosIds.includes(tlo.id));

				return !!tlos || !!tlosApi;
			})
			.map((el) => {
				return el.id.includes('-') ? el.id.split('-')[1] : el.id;
			});

		return this.plansNamesList.filter((el) => pricePlans.includes(el?.id));
	}

	public handleDelete(entity: MpgQrRow) {
		this.qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList);
		const index = this.qualifyingRevenueList?.findIndex((row) => row.id === entity?.id);
		if (!this.qualifyingRevenueList[index].newEntity) {
			this.qualifyingRevenueList[index]['deleted'] = true;
		} else {
			this.qualifyingRevenueList.splice(index, 1);
		}
		const refs: any = this.$refs;
		refs.list.discardRemovalOfEntity();
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
	}

	public showEntityRevertDialog(entity: MpgQrRow) {
		this.entity = entity;
		this.entityRevertDialog = true;
		this.$nextTick().then(() => {
			document
				.querySelectorAll('.v-dialog .pa-3')?.[1]
				?.setAttribute('style', 'justify-content: flex-start !important');
		});
	}

	public async saveQualifyingRevenue() {
		if (!this.modifyData) {
			const payload: MpgChangeSet = {
				...this.existingMpg,
				qrList: [{ entities: this.qualifyingRevenueList }],
			};
			await this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_MPG,
				payload,
			});
		}
	}

	public addNewQr(entity) {
		const invoiceTypes = this.getDictionaries?.invoiceTypes ?? [];
		const types: any = invoiceTypes?.find(
			(x) => x.id === entity.qr.name.name?.split('-')[0].trim()
		);

		let newEntity: MpgQrRow = cloneDeep(entity);
		newEntity.newEntity = true;
		newEntity.partner = entity.partner.name;
		newEntity.qr = entity.qr.name;
		newEntity.startDate = this.modifyData?.validFrom || null;
		newEntity.invoiceType = {
			id: types?.id ?? '',
			name: `${types?.id ?? ''} - ${types?.name ?? ''}`,
		};

		if (!this.isIotcc) {
			newEntity.brand = entity.brand.name;
			if (newEntity?.plansNames?.length === this.plansNamesListFilter?.length) {
				newEntity.plansNames = [{ id: MPG_QR.ALL, name: MPG_QR.ALL }];
			}
		} else {
			newEntity.id = this.qualifyingRevenueList.length + 1;
			newEntity.partner.type = 'Partner';
			newEntity.ciscoRatePlan.name =
				newEntity.ciscoRatePlan.name === MPG_QR.SELECT_ALL
					? MPG_QR.ALL
					: newEntity.ciscoRatePlan.name;
		}

		this.qualifyingRevenueList = [newEntity, ...this.qualifyingRevenueList];

		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
		this.showAddDialog = false;
	}

	public updateQrType(entity: MpgQrRow) {
		const updatedEntity = cloneDeep(entity);
		const allPlans = [{ id: MPG_QR.ALL, name: MPG_QR.ALL }];
		if (updatedEntity?.plansNames?.length === this.plansNamesListFilter?.length) {
			updatedEntity.plansNames = allPlans;
		}
		if (updatedEntity?.plansNames) {
			const qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList);
			const index = qualifyingRevenueList?.findIndex((row) => row.id === this.entity?.id);
			qualifyingRevenueList[index].plansNames =
				updatedEntity.plansNames === allPlans
					? updatedEntity.plansNames
					: updatedEntity.plansNames.filter((el) =>
							this.plansNamesListFilter.map((plan) => plan?.id).includes(el?.id)
					  );
			this.qualifyingRevenueList = qualifyingRevenueList;
		}
		if (updatedEntity?.ciscoRatePlan) {
			const qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList);
			updatedEntity.ciscoRatePlan.name =
				updatedEntity.ciscoRatePlan.name === MPG_QR.SELECT_ALL
					? MPG_QR.ALL
					: updatedEntity.ciscoRatePlan.name;
			qualifyingRevenueList?.map((qr) => {
				if (qr.id === this.entity.id) {
					qr.ciscoRatePlan = updatedEntity.ciscoRatePlan;
				}
			});
			this.qualifyingRevenueList = qualifyingRevenueList;
		}
		this.entity = {};
		const refs: any = this.$refs;
		refs?.list?.discardEntityDetailsDialog();
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
	}

	public closeEntityRevertDialog() {
		this.entityRevertDialog = false;
		this.entity = {};
	}

	public rollbackChanges(entity) {
		this.qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList);
		const index = this.qualifyingRevenueList?.findIndex((row) => row.id === entity?.id);
		this.qualifyingRevenueList[index] = cloneDeep(this.qualifyingRevenueList[index]);
		this.qualifyingRevenueList[index]['deleted'] = false;
		this.entityRevertDialog = false;
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
	}

	public async checkAssociatedPartnerQrList() {
		let termPartner;
		if (!this.modifyData) {
			termPartner = this.existingMpg?.mpgTerms?.[0]?.associatedPartners?.map((item) => item.id);
		} else {
			termPartner = this.getMpgTermData?.associatedPartners?.map((item) => item.id);
		}

		if (termPartner) {
			termPartner = [...termPartner]; // Cleans the array to avoid vuex mutation issues
		}

		const qrPartner = [
			...new Set(
				this.qualifyingRevenueList
					?.filter((row) => row.type === MPG_QR.ASSOCIATED)
					?.map((item) => item?.partner?.id)
			),
		];
		const associatedPartnerIds: (string | undefined)[] = [];
		const removedPartnerIds: (string | undefined)[] = [];

		termPartner?.map((item) => {
			if (!qrPartner.includes(item)) {
				associatedPartnerIds.push(item);
			}
		});
		qrPartner?.map((item) => {
			if (item && !termPartner?.includes(item)) {
				removedPartnerIds.push(item);
			}
		});

		if (associatedPartnerIds.length) {
			await this.fetchAssociatedPartnerQr(associatedPartnerIds);
		}
		if (removedPartnerIds.length) {
			this.qualifyingRevenueList = this.qualifyingRevenueList.filter(
				(row) => !removedPartnerIds.includes(row?.partner?.id)
			);
			if (this.modifyData) {
				this.$emit('updateModify', { entities: this.qualifyingRevenueList });
			}
		}
		this.loading = false;
	}

	public async fetchAssociatedPartnerQr(associatedPartnerIds, populateTable = true) {
		if (this.isIotcc && populateTable) {
			await this.fetchAssociatedPartnerQrForIotcc(associatedPartnerIds);
			return;
		}
		const { data: associatedQrTypeList } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getQrTypesByAssociatedPartnerId(associatedPartnerIds);

		const fullQrList: any = [...new Set(associatedQrTypeList.flatMap((list) => list.qrs))];
		const fullBrandList = associatedQrTypeList
			.flatMap((list) => list.brands)
			.filter((brand) => brand !== undefined);

		this.QRList = [...fullQrList];
		this.brandList = [
			...fullBrandList?.map((brand) => {
				return { id: brand, name: brand };
			}),
		];

		this.createModalLoaders.qrLoading = false;
		this.createModalLoaders.brandsLoading = false;

		if (populateTable) {
			const invoiceTypes = this.getDictionaries?.invoiceTypes ?? [];
			associatedQrTypeList?.map((associatedQr) => {
				associatedQr?.brands?.length
					? associatedQr.brands.push(MPG_QR.ALL)
					: (associatedQr['brands'] = [MPG_QR.ALL]);
				associatedQr.qrs.map((qr) => {
					const types: any = invoiceTypes?.find((x) => x.id === qr.name?.split('-')[0].trim());
					associatedQr.brands.map((item) => {
						const obj = {
							id: this.qualifyingRevenueList.length,
							partner: { id: associatedQr.partner.id, name: associatedQr.partner.name },
							qr: qr,
							invoiceType: {
								id: types?.id ?? '',
								name: `${types?.id ?? ''} - ${types?.name ?? ''}`,
							},
							brand: item,
							plansNames: [{ id: MPG_QR.ALL, name: MPG_QR.ALL }],
							deleted: false,
							type: MPG_QR.ASSOCIATED,
							newEntity: false,
						};
						this.qualifyingRevenueList = [...this.qualifyingRevenueList, obj];
					});
				});
			});
		}
	}

	public async fetchPrimaryPartnerQr(populateTable = true) {
		const currentPartner = cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
		const partnerCategoryId = currentPartner?.partnerCategory?.id;
		const { data: qrTypeList } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getQrTypesByPartnerCategoryId(partnerCategoryId, currentPartner?.id, QR_TYPE.MPG);

		if (this.isIotcc && populateTable) {
			await this.fetchPrimaryPartnerQrForIotcc(qrTypeList);
			return;
		}

		this.QRList = [...qrTypeList];

		let brandList = currentPartner?.brand ?? [];
		if (!brandList.length) {
			brandList = [
				...(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? []),
			];
		}

		this.brandList = [
			...this.brandList,
			...brandList.flatMap((brand) => {
				return { id: brand, name: brand };
			}),
		];

		this.createModalLoaders.qrLoading = false;
		this.createModalLoaders.brandsLoading = false;

		if (populateTable) {
			const invoiceTypes = this.getDictionaries?.invoiceTypes ?? [];
			brandList?.length ? brandList.push(MPG_QR.ALL) : (brandList = [MPG_QR.ALL]);
			qrTypeList?.map((qr) => {
				const types: any = invoiceTypes?.find((x) => x.id === qr.name?.split('-')[0].trim());
				brandList?.map((item) => {
					const obj = {
						id: this.qualifyingRevenueList.length,
						partner: { id: currentPartner.id, name: currentPartner.name },
						qr: qr,
						invoiceType: { id: types?.id ?? '', name: `${types?.id ?? ''} - ${types?.name ?? ''}` },
						brand: item,
						plansNames: [{ id: MPG_QR.ALL, name: MPG_QR.ALL }],
						deleted: false,
						type: MPG_QR.PRIMARY,
					};
					this.qualifyingRevenueList.push(obj);
				});
			});
		}
	}

	public handleSelectedRows(selectedRows: MpgQrRow[]) {
		this.selectedRows = selectedRows;
	}

	public handleDeleteRevertAll() {
		this.qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList);
		if (this.isDeleted) {
			this.selectedRows.map((row: any) => {
				this.qualifyingRevenueList
					.filter((item) => item.id === row.id)
					.map((row) => {
						row.deleted = true;
					});
			});
		} else {
			if (this.selectedRows?.length) {
				this.selectedRows.map((row: any) => {
					this.qualifyingRevenueList
						.filter((item) => item.id === row.id)
						.map((row) => {
							row.deleted = false;
						});
				});
			} else {
				this.showBadge = false;
				this.qualifyingRevenueList
					.filter((row) => row.deleted)
					.map((row) => {
						row.deleted = false;
					});
			}
		}
		this.selectedRows = [];
		const listRef: any = this.$refs?.list;
		const tableRef: any = listRef?.$refs.table;
		if (tableRef?.rowSelected) tableRef.rowSelected = [];

		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}

		this.showDialog = false;
	}

	openDialog(eventType) {
		this.isDeleted = eventType === MPG_QR_EVENT.DELETE;
		this.showDialog = true;
		if (!this.isDeleted) {
			this.revertType = this.selectedRows?.length
				? MPG_QR_DELETE_MSG.SELECTED
				: MPG_QR_DELETE_MSG.ALL;
		}
	}

	public cancel() {
		this.showDialog = false;
		this.showAddDialog = false;
		this.showKeepFilteredDialog = false;
	}

	public showFilter() {
		if (this.filteredData.length !== this.qualifyingRevenueList.length) {
			this.showKeepFilteredDialog = true;
		}
	}
	public handleFilter() {
		this.showBadge = true;
		const entityCollection: any = this.$refs?.list?.['entityCollection'];
		entityCollection.map((entity) => {
			entity.filtered = true;
			entity.deleted = false;
		});

		this.qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList); // Avoids mutation issues
		this.qualifyingRevenueList?.map((qr) => {
			if (!qr.filtered) qr.deleted = true;
			if (qr.hasOwnProperty('filtered')) delete qr.filtered;
		});

		this.qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList); // Triggers change detection in EntityList with updated list
		this.showKeepFilteredDialog = false;
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
	}

	public hideRemoved(flag) {
		this.qualifyingRevenueList = this.qualifyingRevenueList?.map((qr) => {
			return { ...qr, isDisplay: flag ? qr.deleted : false };
		});
		this.qualifyingRevenueList = cloneDeep(this.qualifyingRevenueList);
	}

	public getFilteredData(data) {
		this.filteredData = data;
	}

	public async fetchPrimaryPartnerQrForIotcc(qrTypeList) {
		qrTypeList?.map((qr) => {
			this.plansNamesList?.map((planName: any) => {
				const obj = {
					id: this.qualifyingRevenueList.length,
					partner: { id: this.currentPartner.id, name: this.currentPartner.name },
					qr: qr,
					ciscoRatePlan: { id: planName.id, name: planName.name },
					deleted: false,
					type: MPG_QR.PRIMARY,
					hideEditBtn: true,
				};
				this.qualifyingRevenueList.push(obj);
			});
		});
	}

	public async fetchAssociatedPartnerQrForIotcc(associatedPartnerIds) {
		const partnerCategoryId = this.currentPartner?.partnerCategory?.id;
		const { data: associatedQrTypeList } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getQrTypesByPartnerCategoryId(partnerCategoryId, this.currentPartner?.id, QR_TYPE.MPG);
		let associatedPartner;
		if (!this.modifyData) {
			associatedPartner = this.existingMpg?.mpgTerms?.[0]?.associatedPartners ?? [];
		} else {
			associatedPartner = this.getMpgTermData?.associatedPartners ?? [];
		}
		if (!this.qualifyingRevenueList.some((qr) => qr.hasOwnProperty('type'))) {
			this.qualifyingRevenueList = this.qualifyingRevenueList?.map((qr) => {
				return {
					...qr,
					type: qr?.partner?.id === this.currentPartner?.id ? MPG_QR.PRIMARY : MPG_QR.ASSOCIATED,
				};
			});
		}
		const allRatePlanList = await this.fetchAssociatedPartnerList(associatedPartnerIds);
		const existingAssociatedPartner = Array.from(
			new Set(
				this.qualifyingRevenueList
					?.filter((qr) => qr.type === MPG_QR.ASSOCIATED)
					?.flatMap((qr) => qr.partner)
					?.map((partner) => partner?.id)
			)
		);
		associatedPartner.map(async (partner) => {
			if (!existingAssociatedPartner.includes(partner.id)) {
				const ratePlanList =
					allRatePlanList?.filter((rate) => rate.id === partner.id)?.[0]?.list ?? [];
				ratePlanList.push({ id: MPG_QR.ALL, name: MPG_QR.ALL });
				associatedQrTypeList?.map((qr) => {
					ratePlanList?.map((planName: any) => {
						const obj = {
							id: this.qualifyingRevenueList.length,
							partner: { id: partner.id, name: partner.name },
							qr: qr,
							ciscoRatePlan: { id: planName.id, name: planName.name },
							deleted: false,
							type: MPG_QR.ASSOCIATED,
							hideEditBtn: !this.modifyData,
						};
						this.qualifyingRevenueList = [...this.qualifyingRevenueList, obj];
					});
				});
			}
		});
		const qrAssociatedPartner = associatedPartner?.map((partner) => partner.id) ?? [];
		existingAssociatedPartner.map((partner) => {
			if (!qrAssociatedPartner.includes(partner)) {
				this.qualifyingRevenueList = this.qualifyingRevenueList.filter(
					(qr) => qr?.['partner']?.id !== partner
				);
			}
		});
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.qualifyingRevenueList });
		}
	}

	async fetchAssociatedPartnerList(associatedPartnerIds) {
		if (typeof associatedPartnerIds === 'string')
			associatedPartnerIds = associatedPartnerIds?.split(',');
		const rpList: any = [];
		await Promise.all(
			associatedPartnerIds?.map(async (id) => {
				const { data: ratePlanList } = await RepositoryFactory.get(
					'repoMpgDictionaries'
				).getPricePlanByPartnerId(id);
				const obj = { id: id, list: ratePlanList };
				rpList.push(obj);
				return;
			})
		);
		return rpList;
	}

	async fetchCiscoRatePlan(partnerId) {
		this.ciscoRatePlanList = [{ id: MPG_QR.ALL, name: MPG_QR.SELECT_ALL }];
		const { data: ratePlanList } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getPricePlanByPartnerId(partnerId);
		this.ciscoRatePlanList = [...this.ciscoRatePlanList, ...ratePlanList];
	}
}
</script>
