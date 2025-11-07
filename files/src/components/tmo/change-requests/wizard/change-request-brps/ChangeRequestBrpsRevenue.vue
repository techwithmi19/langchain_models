<template>
	<div v-if="!loading">
		<entity-list
			ref="list"
			entity-table-config-name="headerChangeRequestBrpsRevenue"
			:entities="brpsRevenueList"
			:hide-creation-button="true"
			@initEditEntity="handleOpenDialogEdit"
			@entityDeleteDelegate="handleDelete"
			:delete-custom-message="$t('app.notification.DISCARD_REVENUE')"
			@initRollbackOfEntity="showEntityRevertDialog"
			:permission-type="'REVENUE'"
			:tab-restriction="TAB_RESTRICTION_BRPS_REVENUE"
			group-values-header-name="plansNames"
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
					:label="$t('app.buttonNames.tmo.ADD_NEW_REVENUE')"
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
					:tab-restriction="TAB_RESTRICTION_BRPS_REVENUE"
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
					:tab-restriction="TAB_RESTRICTION_BRPS_REVENUE"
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
					:tab-restriction="TAB_RESTRICTION_BRPS_REVENUE"
					content-class="ml-2"
					@click="openDialog('revert')"
				/>
			</template>
			<template v-slot:entity-form="{ formEntity }">
				<entity-form
					v-if="!formLoading"
					ref="form"
					details-fields-name="formChangeRequestBrpsRevenue"
					:input-entity="entity"
					:tab-restriction="TAB_RESTRICTION_BRPS_REVENUE"
					:create-button-name="$t(`app.dynamic.buttonNames.Add`)"
					:action-override="'edit'"
					@entitySavingDelegate="updateEntity"
					@actionDiscardCreateEditEntity="updateEntity"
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
							:items="plansNamesList"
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
			:title="
				isDeleted
					? $t('app.label.tmo.DELETE_BRPS_REVENUE')
					: $t('app.label.tmo.REVERT_BRPS_REVENUE')
			"
			@close="cancel"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{
							isDeleted
								? $t('app.notification.BULK_DELETE_REVENUE')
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
			:title="$t('app.label.tmo.KEEP_FILTER_REVENUE')"
			@close="cancel"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ $t('app.notification.KEEP_FILTERED_REVENUE_ONLY') }}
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
			:title="$t('app.label.tmo.ADD_NEW_REVENUE')"
			content-class="px-5 pb-5"
			width="500"
			persistent
			@close="cancel"
		>
			<entity-form
				v-if="!formLoading"
				ref="formCreate"
				details-fields-name="formChangeRequestBrpsRevenueCreate"
				:scenario="getCurrentScenario"
				:input-entity="entity"
				@entity-updated-field="handleEntityUpdated"
				:action-override="actionOverrideForm"
				:create-button-name="$t(`app.dynamic.buttonNames.Add`)"
				:default-values="computedDefaultValues"
				@entityCreationDelegate="addNewQr"
				@actionDiscardCreateEditEntity="cancel"
			>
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
			</entity-form>
			<tmo-loader v-else :loading="formLoading" bigger></tmo-loader>
		</entity-dialog>
	</div>
	<tmo-loader v-else :loading="loading" bigger></tmo-loader>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityList from '@/components/commons/EntityList.vue';
import { BrpsRevenueRow } from '@/models/BrpsRevenueModels.model';
import { cloneDeep } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { BrpsChangeSet } from '@/models/BrpsChangeSet.model';
import { namespace } from 'vuex-class';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { BRPS_REVENUE } from '@/utils/mixins/enums/tmo/brps';
import { QR_TYPE } from '@/utils/mixins/enums/tmo/common-constants';
import { SimpleObject } from '@/models/SimpleObject.model';
import { BrpsDictionary } from '@/models/BrpsDictionary.model';
import { TimelineItem } from '@/models/TimelineItem.model';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import {
	PRICE_PLAN_FORM_STATE,
	PRICE_PLAN_STATUSES,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import { BRPS_REVENUE_DELETE_MSG, BRPS_REVENUE_EVENT } from '@/utils/mixins/enums/tmo/brps';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const changeRequest = namespace('changeRequest');
const brpsData = namespace('brps');
const pricePlans = namespace('pricePlans');
const offerings = namespace('offerings');

@Component({
	components: {
		TmoLoader,
		EntityList,
		EntityForm,
		EntityReferenceFieldAutocomplete,
		EntityDelete,
		EntitySecureButton,
		EntityDialog,
		EntityFormField,
	},
})
export default class ChangeRequestBrpsRevenue extends Vue {
	@changeRequest.Getter
	getCurrentPartner!: any;

	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	getActionsByName!: any;

	@brpsData.Getter
	public getBrpsId!: string;

	@brpsData.Getter
	public getDictionaries!: BrpsDictionary;

	@pricePlans.Getter
	getPricePlanSelectedItem!: any;

	@offerings.Getter
	public getOfferings!: any;

	@Prop({ type: Number })
	public readonly step!: number;

	@Prop({ type: Object })
	public readonly modifyData!: TimelineItem;

	public loading = false;
	public TAB_RESTRICTION_BRPS_REVENUE = TAB_RESTRICTION_KEYS.BRPS_REVENUE;
	public brpsRevenueList: BrpsRevenueRow[] = [];
	public existingBrps: BrpsChangeSet = {};
	public brandList: (SimpleObject | undefined)[] = [];
	public createModalLoaders = { revenueLoading: false, ppLoading: false, brandsLoading: false };
	public formLoading = false;
	public entity: BrpsRevenueRow = {};
	public plansNamesList: (SimpleObject | undefined)[] = [];
	public entityRevertDialog = false;
	public showBadge = false;
	public filteredData = [];
	public showKeepFilteredDialog = false;
	public allTlosApi: any = [];
	public allPricePlansFromApi: any = [];
	public showDialog = false;
	public showAddDialog = false;
	public plansNamesListFilter: (SimpleObject | undefined)[] = [];
	public selectedRows: BrpsRevenueRow[] = [];
	public isDeleted = false;
	public revertType = '';
	public QRList: (SimpleObject | undefined)[] = [];

	@Watch('step')
	async onStepChanged(step: number) {
		this.loading = true;
		this.existingBrps = cloneDeep(
			this.getChangeSetPayloadByActionAndId(this.getBrpsId, WIZARD_ACTIONS.UPSERT_BRPS) ?? {}
		);
		if (step === 2 && this.modifyData?.status === PRICE_PLAN_STATUSES.NEW) {
			this.loadBrpsDataForModification();
		} else if (step === 2) {
			this.getRevenueList();
		}
	}

	@Watch('modifyData')
	onModifyChanged(data) {
		this.loading = true;
		this.brpsRevenueList = [];
		if (data.status !== PRICE_PLAN_STATUSES.NEW) {
			this.getRevenueList();
		} else {
			this.loadBrpsDataForModification();
		}
	}

	get isNewStatus() {
		return !this.modifyData || this.modifyData?.status === PRICE_PLAN_STATUSES.NEW;
	}

	get isITAPartner() {
		const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner || false;
	}

	get showHideRemoved() {
		return !this.brpsRevenueList?.filter((qr) => qr.deleted).length;
	}

	get getDeletedRows() {
		return this.selectedRows.every((row) => row.deleted);
	}

	get getRevertedRows() {
		return this.brpsRevenueList.every((row) => !row.deleted);
	}

	get getDeleteCount() {
		return this.selectedRows?.filter((row) => !row.deleted)?.length;
	}

	get getRevertCount() {
		const count = this.selectedRows?.filter((row) => row.deleted)?.length;
		return count ? `(${count})` : 'All';
	}

	get isHideButtonNewQr() {
		return !!this.modifyData && this.modifyData?.status === PRICE_PLAN_STATUSES.NEW;
	}

	get getCurrentScenario() {
		return SCENARIO_KEYS_ENUM.MODIFY_ENTITY; // Only used in Add new QR modal, which only shows up in modify mode
	}

	get actionOverrideForm() {
		return PRICE_PLAN_FORM_STATE.CREATE;
	}

	get computedDefaultValues() {
		return {
			partner: {
				id: this.getCurrentPartner.id,
				name: this.getCurrentPartner.name,
			},
		};
	}

	async getRevenueList() {
		this.existingBrps = cloneDeep(
			this.getChangeSetPayloadByActionAndId(this.getBrpsId, WIZARD_ACTIONS.UPSERT_BRPS) ?? {}
		);
		if (!this.modifyData?.entities) {
			if (this.existingBrps?.qrList?.[0].entities?.length) {
				this.brpsRevenueList = cloneDeep(this.existingBrps.qrList[0].entities);
			} else {
				this.brpsRevenueList = [];
				await this.fetchPrimaryPartnerRevenue();
			}
		} else {
			this.brpsRevenueList = cloneDeep(this.modifyData?.entities) ?? [];
		}

		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}
		this.loading = false;
	}

	async loadBrpsDataForModification() {
		if (!this.brpsRevenueList.length) {
			let qrList;
			if (!this.modifyData) {
				qrList = this.existingBrps?.qrList?.[0]?.entities;
			} else {
				qrList = this.getPricePlanSelectedItem?.entities;
			}
			if (qrList) {
				this.brpsRevenueList = [...qrList];
			} else {
				await this.getRevenueList();
			}
		}
	}

	public async fetchPrimaryPartnerRevenue(populateTable = true) {
		const currentPartner = cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
		const partnerCategoryId = currentPartner?.partnerCategory?.id;
		const { data: revenueTypeList } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getQrTypesByPartnerCategoryId(partnerCategoryId, currentPartner?.id, QR_TYPE.BRPS);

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

		this.createModalLoaders.revenueLoading = false;
		this.createModalLoaders.brandsLoading = false;

		if (populateTable) {
			const invoiceTypes = this.getDictionaries?.invoiceTypes ?? [];
			if (!brandList?.length) brandList = [BRPS_REVENUE.ALL];
			revenueTypeList?.map((revenue) => {
				const types: any = invoiceTypes?.find((x) => x.id === revenue.name?.split('-')[0].trim());
				brandList?.map((item) => {
					const obj = {
						id: this.brpsRevenueList.length,
						partner: { id: currentPartner.id, name: currentPartner.name },
						qr: revenue,
						invoiceType: { id: types?.id ?? '', name: `${types?.id ?? ''} - ${types?.name ?? ''}` },
						brand: item === BRPS_REVENUE.ALL ? '' : item,
						plansNames: [],
						deleted: false,
					};
					this.brpsRevenueList.push(obj);
				});
			});
			this.loading = false;
		}
	}

	public async handleOpenDialogEdit(entity: BrpsRevenueRow) {
		await this.fetchPricePlanData();
		this.entity = entity;
	}

	async fetchPricePlanData() {
		this.formLoading = true;
		this.plansNamesList = [];
		if (this.getCurrentPartner?.id) {
			const { data: ratePlanList } = await RepositoryFactory.get(
				'repoMpgDictionaries'
			).getPricePlanByPartnerId(this.getCurrentPartner?.id);
			this.plansNamesList = [...this.plansNamesList, ...ratePlanList];
		}
		const pricePlanList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);
		pricePlanList?.map((pricePlan) => {
			const obj: any = {
				id: pricePlan?.tariffId?.toString() ?? pricePlan.id,
				name: pricePlan.name,
			};
			const index = this.plansNamesList?.findIndex((x: any) => x.id === obj.id);
			if (this.plansNamesList.length && index !== -1) {
				this.plansNamesList[index].name = obj.name;
			} else {
				this.plansNamesList.push(obj);
			}
		});

		this.formLoading = false;
	}

	public handleDelete(entity: BrpsRevenueRow) {
		this.brpsRevenueList = cloneDeep(this.brpsRevenueList);
		const index = this.brpsRevenueList?.findIndex((row) => row.id === entity?.id);
		if (!this.brpsRevenueList[index].newEntity) {
			this.brpsRevenueList[index]['deleted'] = true;
		} else {
			this.brpsRevenueList.splice(index, 1);
		}
		const refs: any = this.$refs;
		refs.list.discardRemovalOfEntity();
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}
	}

	public showEntityRevertDialog(entity: BrpsRevenueRow) {
		this.entity = entity;
		this.entityRevertDialog = true;
		this.$nextTick().then(() => {
			document
				.querySelectorAll('.v-dialog .pa-3')?.[1]
				?.setAttribute('style', 'justify-content: flex-start !important');
		});
	}

	public closeEntityRevertDialog() {
		this.entityRevertDialog = false;
		this.entity = {};
	}

	public rollbackChanges(entity) {
		this.brpsRevenueList = cloneDeep(this.brpsRevenueList);
		const index = this.brpsRevenueList?.findIndex((row) => row.id === entity?.id);
		this.brpsRevenueList[index] = cloneDeep(this.brpsRevenueList[index]);
		this.brpsRevenueList[index]['deleted'] = false;
		this.entityRevertDialog = false;
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}
	}

	public handleSelectedRows(selectedRows: BrpsRevenueRow[]) {
		this.selectedRows = selectedRows;
	}

	public async saveRevenue() {
		this.existingBrps = cloneDeep(
			this.getChangeSetPayloadByActionAndId(this.getBrpsId, WIZARD_ACTIONS.UPSERT_BRPS) ?? {}
		);
		if (!this.modifyData) {
			const payload: BrpsChangeSet = {
				...this.existingBrps,
				qrList: [{ entities: this.brpsRevenueList }],
			};
			await this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_BRPS,
				payload,
			});
		}
	}

	public updateEntity(entity: BrpsRevenueRow) {
		const updatedEntity = cloneDeep(entity);
		if (updatedEntity?.plansNames) {
			const index = this.brpsRevenueList?.findIndex((row) => row.id === this.entity?.id);
			this.brpsRevenueList[index].plansNames =
				typeof updatedEntity?.plansNames[0] === 'string'
					? this.plansNamesList
					: updatedEntity?.plansNames?.filter((plan: any) =>
							this.plansNamesList?.find((name: any) => name.id === plan.id)
					  );
		}
		this.entity = {};
		const refs: any = this.$refs;
		refs?.list?.discardEntityDetailsDialog();

		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}
	}

	public showFilter() {
		if (this.filteredData.length !== this.brpsRevenueList.length) {
			this.showKeepFilteredDialog = true;
		}
	}

	public cancel() {
		this.showDialog = false;
		this.showAddDialog = false;
		this.showKeepFilteredDialog = false;
	}

	public getFilteredData(data) {
		this.filteredData = data;
	}

	public handleFilter() {
		this.showBadge = true;
		const entityCollection: any = this.$refs?.list?.['entityCollection'];
		entityCollection.map((entity) => {
			entity.filtered = true;
			entity.deleted = false;
		});

		this.brpsRevenueList = cloneDeep(this.brpsRevenueList); // Avoids mutation issues
		this.brpsRevenueList?.map((qr) => {
			if (!qr.filtered) qr.deleted = true;
			if (qr.hasOwnProperty('filtered')) delete qr.filtered;
		});

		this.brpsRevenueList = cloneDeep(this.brpsRevenueList); // Triggers change detection in EntityList with updated list
		this.showKeepFilteredDialog = false;
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}
	}

	public hideRemoved(flag) {
		this.brpsRevenueList = this.brpsRevenueList?.map((qr) => {
			return { ...qr, isDisplay: flag ? qr.deleted : false };
		});
		this.brpsRevenueList = cloneDeep(this.brpsRevenueList);
	}

	openDialog(eventType) {
		this.isDeleted = eventType === BRPS_REVENUE_EVENT.DELETE;
		this.showDialog = true;
		if (!this.isDeleted) {
			this.revertType = this.selectedRows?.length
				? BRPS_REVENUE_DELETE_MSG.SELECTED
				: BRPS_REVENUE_DELETE_MSG.ALL;
		}
	}

	public handleDeleteRevertAll() {
		this.brpsRevenueList = cloneDeep(this.brpsRevenueList);
		if (this.isDeleted) {
			this.selectedRows.map((row: any) => {
				this.brpsRevenueList
					.filter((item) => item.id === row.id)
					.map((row) => {
						row.deleted = true;
					});
			});
		} else {
			if (this.selectedRows?.length) {
				this.selectedRows.map((row: any) => {
					this.brpsRevenueList
						.filter((item) => item.id === row.id)
						.map((row) => {
							row.deleted = false;
						});
				});
			} else {
				this.showBadge = false;
				this.brpsRevenueList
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
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}

		this.showDialog = false;
	}

	public async handleOpenDialogCreate() {
		this.showAddDialog = true;
		this.formLoading = true;

		await this.getOfferings?.forEach((el) => {
			RepositoryFactory.get('repoTopLevelOffering')
				.get(el.id)
				.then(({ data: offering }) => {
					this.allTlosApi.push({ ...el, ...offering });
				});
		});

		const { data: allPricePlans } = await RepositoryFactory.get(
			'repoPricePlanList'
		).getTloPricePlan(this.getCurrentPartner?.id);

		this.allPricePlansFromApi = allPricePlans;
		const currentPartner = cloneDeep(
			this.getCurrentPartner ??
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
				{}
		);
		const partnerCategoryId = currentPartner?.partnerCategory?.id;
		const { data: revenueTypeList } = await RepositoryFactory.get(
			'repoMpgDictionaries'
		).getQrTypesByPartnerCategoryId(partnerCategoryId, currentPartner?.id, QR_TYPE.BRPS);
		this.QRList = revenueTypeList;
		const newBrandList =
			this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? [];

		const existingBrandList = currentPartner?.brand ?? [];
		this.brandList = [...newBrandList, ...existingBrandList]?.flatMap((brand) => {
			return { id: brand, name: brand };
		});
		await this.fetchPricePlanData();
		if (this.brandList.length) {
			this.$refs?.formCreate?.editFieldConfiguration('brand', 'vee', 'required', false);
		}
		this.plansNamesListFilter = this.plansNamesList;
		this.formLoading = false;
	}

	async handleEntityUpdated({ formFieldValue, entity }) {
		if (formFieldValue === 'brand') {
			this.$refs?.formCreate?.simpleSetter('plansNames', null);
			if (entity.brand) {
				let tlosIds = this.allTlosApi
					?.filter((el) => el.brand === entity.brand?.id)
					.map((el) => el.id);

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
				this.plansNamesListFilter = this.plansNamesList.filter((el) => pricePlans.includes(el?.id));
			} else {
				this.plansNamesListFilter = this.plansNamesList;
			}
		}
	}

	public addNewQr(entity) {
		let newEntity: BrpsRevenueRow = cloneDeep(entity);
		newEntity.newEntity = true;
		newEntity.partner = entity.partner;
		newEntity.revenue = entity.qr.name;
		newEntity.qr = entity.qr.name;
		newEntity.startDate = this.modifyData?.validFrom || null;

		if (entity.brand) newEntity.brand = entity.brand.name;
		const invoiceTypes = this.getDictionaries?.invoiceTypes ?? [];
		const types: any = invoiceTypes?.find(
			(x) => x.id === newEntity?.revenue?.name?.split('-')[0].trim()
		);
		newEntity.invoiceType = {
			id: types?.id ?? '',
			name: `${types?.id ?? ''} - ${types?.name ?? ''}`,
		};
		if (newEntity?.plansNames) {
			newEntity.plansNames =
				typeof newEntity?.plansNames[0] === 'string'
					? this.plansNamesListFilter
					: newEntity?.plansNames?.filter((plan: any) =>
							this.plansNamesListFilter?.find((name: any) => name.id === plan.id)
					  );
		}

		this.brpsRevenueList = [newEntity, ...this.brpsRevenueList];
		if (this.modifyData) {
			this.$emit('updateModify', { entities: this.brpsRevenueList });
		}
		this.showAddDialog = false;
	}
}
</script>

<style scoped></style>
