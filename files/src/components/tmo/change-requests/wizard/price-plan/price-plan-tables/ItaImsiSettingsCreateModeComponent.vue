<template>
	<div>
		<entity-form
			ref="itaImsiSettingsForm"
			details-fields-name="formItaImsiSettings"
			disable-actions
			:dynamic-disabled-config="formDisableConfig"
			:action-override="actionOverride"
			:input-entity="itaImsi"
			@entity-updated-field="handleEntityUpdated"
			@input="handleDataInput"
		>
		</entity-form>

		<div class="change-request-imsi-form-component" v-if="showIMSI">
			<entity-data-table
				entity-headers-name="headersChangeRequestITAIMSIRange"
				:group-by="getCurrentPartner ? 'category' : undefined"
				:entities="entityList"
				@initEditingOfEntity="openEditRangeDialog"
				@initRemovalOfEntity="entityDeleteDelegate"
				hide-search-row
			>
				<template v-slot:custom.pricePlan="{ entity }">
					<span>{{ showPricePlan(entity) }}</span>
				</template>
				<template v-slot:tableHeader>
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.CREATE_IMSI_RANGE')"
						:disabled="!pricePlanList.length"
						icon-embedded="mdi-plus"
						color="primary"
						@click="
							showPopup = true;
							imsiRangeOverlapError = null;
						"
					/>
				</template>
			</entity-data-table>
			<entity-dialog
				v-model="showPopup"
				:title="dialogTitle"
				confirmation-dialog
				@close="closeDialog"
			>
				<entity-banner
					v-if="imsiRangeOverlapError"
					class="mb-2"
					:banner-text="imsiRangeOverlapError.message"
					:icon="
						imsiRangeOverlapError.level === 'ERROR'
							? globalIcons.result.alert
							: globalIcons.label.alert
					"
					:icon-color="imsiRangeOverlapError.level === 'ERROR' ? '#FF5260' : '#FFB02E'"
					:banner-color="imsiRangeOverlapError.level === 'ERROR' ? '#FFEAE9' : '#FFF4CC'"
					banner-width="100%"
				>
				</entity-banner>
				<entity-form
					ref="formChangeRequestITAIMSIRange"
					details-fields-name="formChangeRequestITAIMSIRange"
					:action-override="changeRequestItaImsiForm ? 'edit' : 'create'"
					:input-entity="changeRequestItaImsiForm"
					@entityCreationDelegate="entityCreate"
					@entitySavingDelegateDelta="entitySaved"
					@actionDiscardCreateEditEntity="closeDialog"
					@entity-updated-field="testIMSIRanges"
				>
					<template
						v-slot:custom.pricePlan="{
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
							:value="simpleGetter('pricePlan')"
							:items="pricePlanNames"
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
			</entity-dialog>
			<entity-delete
				:entity-delete-dialog="entityDeleteDialog"
				:entity="tempDeleteEntity"
				:custom-title="
					$t('app.dynamic.titles.Delete', { entityType: $t('app.dynamic.types.full.IMSIRange') })
				"
				:custom-message="deleteMessage"
				:disabled-button="disabledButton"
				@disapprove-deletion="cancelOrDiscardDelete"
				@entityDeleteDelegate="deleteRange"
			/>
		</div>

		<template>
			<tmo-entity-simple-dialog
				:show-dialog="itaTypeChangeModal"
				:title="$t('app.notification.CONFIRM_CHANGE_STEP')"
				:message="$t('app.notification.CONFIRM_ITA_TYPE_CHANGE')"
				button-name="continue"
				button-type="primary"
				@onOk="confirmItaChange"
				@onCancel="cancelItaChange"
			/>
		</template>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop, Watch } from 'vue-property-decorator';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { namespace } from 'vuex-class';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { EventBus } from '@/plugins/event-bus';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { IMSI_PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog.vue';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');

@Component({
	components: {
		EntityForm,
		EntityDataTable,
		EntitySecureButton,
		EntityDialog,
		EntityDelete,
		EntityReferenceFieldAutocomplete,
		EntityBanner,
		TmoEntitySimpleDialog,
	},
})
export default class ItaImsiSettingsCreateModeComponent extends Vue {
	@Prop({ type: Object })
	partner!: any;

	@Prop({ type: Array })
	partnerPricePlans!: any;

	@Prop({ type: Object })
	partnerImsiSettings!: any;

	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@pricing.Getter
	public getITAType!: string;

	@Prop({ type: Object })
	changeRequest!: any;

	@changeRequest.Getter
	public getActionsByName!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	public hasChangeSetCurrentEntity!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	public showIMSI = false;
	public showPopup = false;
	public changeRequestItaImsiForm: any = null;
	public imsiRangeOverlapError: any = null;
	public newlyAddedRangeList: any = [];
	public tempDeleteEntity: any = null;
	public deleteMessage: any = null;
	public entityDeleteDialog = false;
	public partnerRangeList = [];
	public disabledButton = false;
	public loadingExistingImsiOverlap = false;
	public itaTypeChangeModal = false;
	public newItaType = '';

	get itaImsi(): any {
		const partnerPP = cloneDeep(this.partnerImsiSettings);
		if (!this.getITAType && partnerPP?.itaType) {
			this.$store.dispatch('pricing/setITAType', partnerPP.itaType);
		}
		const imsiData = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
		const upsertPlan = cloneDeep(imsiData);
		if (!this.getITAType && upsertPlan.itaType && !partnerPP) {
			this.$store.dispatch('pricing/setITAType', upsertPlan.itaType);
		}
		if (upsertPlan?.itaType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES)
			upsertPlan.itaType = IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES;
		if (partnerPP?.itaType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES)
			partnerPP.itaType = IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES;

		if (isEmpty(upsertPlan) && isEmpty(partnerPP) && this.getITAType) {
			return {
				fileFormat:
					this.getITAType !== IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES
						? 'IMSI, Price Plan, Attribute1, Attribute2'
						: null,
				itaType:
					this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES
						? IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES
						: this.getITAType,
			};
		}
		return { ...upsertPlan, ...partnerPP };
	}

	get pricePlanList(): any {
		const upsertPricePlan = this.getActionsByName(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
		return [...upsertPricePlan, ...(this.partnerPricePlans ?? [])];
	}

	get actionOverride(): string {
		return isEmpty(this.itaImsi?.itaType) ? 'create' : 'edit';
	}

	get formDisableConfig(): any {
		return {
			itaType: (entity) => {
				this.showIMSI = isEmpty(entity?.itaType) ? false : entity?.itaType?.includes('Ranges');
				return !this.getCurrentPartner;
			},
			filePrefix: () => {
				return !this.partner;
			},
		};
	}

	get entityList() {
		const upsertImsi = this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI).map((imsi) => {
			return {
				...imsi,
				hideRollbackBtn: true,
			};
		});

		const partnerImsi = this.partnerImsiSettings?.imsiRangeList ?? [];
		if (partnerImsi.length) {
			partnerImsi.forEach((imsi, index) => {
				imsi.id = index;
				imsi.name = imsi.imsiStartRange + '-' + imsi.imsiEndRange;
				imsi.pricePlan = imsi.planName;
				imsi.hideDeleteBtn = true;
				imsi.hideEditBtn = true;
				imsi.hideRollbackBtn = true;
			});

			const updatedPartnerImsi = partnerImsi.map((imsi) => {
				return {
					...imsi,
					category: TABLE_CATEGORIES.EXISTING,
					edited: this.hasChangeSetCurrentEntity(imsi.id),
				};
			});

			return [...upsertImsi, ...updatedPartnerImsi];
		}
		return [...upsertImsi];
	}

	get dialogTitle() {
		return this.changeRequestItaImsiForm
			? this.$t('app.buttonNames.tmo.EDIT_IMSI_RANGE')
			: this.$t('app.buttonNames.tmo.CREATE_IMSI_RANGE');
	}

	get pricePlanNames() {
		const upsertPricePlans =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN).filter(
				(x) => !x.penaltyFee
			) ?? [];
		return [...upsertPricePlans, ...(this.partnerPricePlans ?? [])]
			.filter((x) => x.penaltyFee === 'F' || !x.penaltyFee)
			.map((el) => ({
				id: el.id,
				name: el.name,
			}));
	}

	handleDataInput(value) {
		if (value.itaType && this.getITAType) {
			this.newItaType = value.itaType;
			this.openItaTypeChangeModal();
		}
	}

	handleEntityUpdated({ formFieldValue, entity }) {
		if (formFieldValue === 'itaType') {
			this.showIMSI = false;
			let itaType = entity?.itaType;

			if (!this.getITAType) {
				this.$store.dispatch('pricing/setITAType', itaType);
			}
		}
		if (formFieldValue === 'filePrefix') {
			this.$store.dispatch('pricing/setFilePrefix', entity?.filePrefix);
			const planList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
			planList.forEach((payload) => {
				if (payload?.defaultPlan) {
					const payloadData = cloneDeep(payload);
					payloadData.filePrefix = entity?.filePrefix;
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						payload: payloadData,
					});
				}
			});
		}
	}

	closeDialog() {
		this.showPopup = false;
		this.changeRequestItaImsiForm = null;
		const formRef: any = this.$refs.formChangeRequestITAIMSIRange;
		if (formRef?.entity) {
			formRef.entity = cloneDeep({});
		}
	}

	async entityCreate(entity) {
		try {
			const id = await generateUniqueId();
			const action = this.generateAction(WIZARD_ACTIONS.UPSERT_IMSI, id, {
				itaType: this.getITAType,
				name: `${entity.imsiRangeFrom}-${entity.imsiRangeTo}`,
				...entity,
				category: TABLE_CATEGORIES.NEW,
			});
			await this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => {
				this.newlyAddedRangeList = this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI);
				this.closeDialog();
			});
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	entitySaved(entity) {
		const action = this.generateAction(
			WIZARD_ACTIONS.UPSERT_IMSI,
			this.changeRequestItaImsiForm.id,
			entity.entity
		);
		action.payload.name = this.updateEntityName(entity);
		const indexNewlyAddedRange = this.newlyAddedRangeList.findIndex(
			(range: any) => range.id === action.payload.id
		);
		if (indexNewlyAddedRange > -1) {
			this.newlyAddedRangeList[indexNewlyAddedRange] = this.getActionsByName(
				WIZARD_ACTIONS.UPSERT_IMSI
			).find((action) => action.id === this.newlyAddedRangeList[indexNewlyAddedRange].id);
		}
		if (
			isEmpty(
				this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI).find(
					(action) => action.id === this.changeRequestItaImsiForm.id
				)
			)
		) {
			this.$store.dispatch('changeRequest/addToChangeSet', action);
		} else {
			action.payload.edited = true;
			this.$store.dispatch('changeRequest/updateChangeSetAction', action);
		}
		this.closeDialog();
	}

	generateAction(action, id, payload) {
		return {
			action,
			payload: {
				id,
				...payload,
			},
		};
	}

	openEditRangeDialog(entity) {
		this.showPopup = true;
		this.changeRequestItaImsiForm = entity;
	}

	entityDeleteDelegate(entity) {
		this.tempDeleteEntity = entity;
		this.deleteMessage = this.$t('app.notification.DELETE_IMSI', {
			name: entity.name,
		});
		this.entityDeleteDialog = true;
	}

	cancelOrDiscardDelete() {
		this.entityDeleteDialog = false;
		this.tempDeleteEntity = null;
		this.deleteMessage = null;
	}

	deleteRange(entity) {
		this.partnerRangeList.find((range: any) => {
			if (range.id === entity.id) {
				range.deleted = true;
				entity.deleted = true;
				entity.category = TABLE_CATEGORIES.DELETED;
				const action = this.generateAction(WIZARD_ACTIONS.DELETE_IMSI, entity.id, entity);

				this.$store.dispatch('changeRequest/addToChangeSet', action);
				return true;
			} // TODO: need to refactor
		});
		this.$store.dispatch('changeRequest/deleteChangeSetAction', {
			action: WIZARD_ACTIONS.UPSERT_IMSI,
			id: entity.id,
		});
		this.cancelOrDiscardDelete();
	}

	updateEntityName(entity) {
		const imsiRangeFrom = entity.patch.imsiRangeFrom
			? entity.patch.imsiRangeFrom
			: entity.entity.imsiRangeFrom;
		const imsiRangeTo = entity.patch.imsiRangeTo
			? entity.patch.imsiRangeTo
			: entity.entity.imsiRangeTo;
		return `${imsiRangeFrom}-${imsiRangeTo}`;
	}

	showPricePlan(entity) {
		if (typeof entity?.pricePlan === 'object') return entity?.pricePlan?.name;
		return entity?.pricePlan;
	}

	async validateImsiRange(imsiRangeFrom, imsiRangeTo) {
		try {
			const crRepo = RepositoryFactory.get('repoChangeRequestValidate');
			const imsiOverlap = await crRepo.validateImsi(imsiRangeFrom, imsiRangeTo);
			if (imsiOverlap?.data?.length) {
				this.imsiRangeOverlapError = {
					level: 'WARNING',
					message: this.$t('app.error.IMSI_RANGE_OVERLAP', {
						crName: imsiOverlap.data[0].name,
						imsiRangeFrom: imsiRangeFrom,
						imsiRangeTo: imsiRangeTo,
					}),
				};
			}
			this.loadingExistingImsiOverlap = false;
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	async testIMSIRanges(dialogValues) {
		this.imsiRangeOverlapError = null;
		if (dialogValues?.entity.imsiRangeFrom && dialogValues?.entity.imsiRangeTo) {
			this.loadingExistingImsiOverlap = true;
			const dialogRangeFrom = dialogValues.entity.imsiRangeFrom;
			const dialogRangeTo = dialogValues.entity.imsiRangeTo;

			this.entityList.forEach((existingIMSIRange) => {
				const dialogRangeFromValidation =
					this.changeRequestItaImsiForm?.imsiRangeFrom !== existingIMSIRange.imsiRangeFrom &&
					existingIMSIRange.imsiRangeFrom <= dialogRangeFrom &&
					dialogRangeFrom <= existingIMSIRange.imsiRangeTo;
				const dialogRangeToValidation =
					this.changeRequestItaImsiForm?.imsiRangeTo !== existingIMSIRange.imsiRangeTo &&
					existingIMSIRange.imsiRangeFrom <= dialogRangeTo &&
					dialogRangeTo <= existingIMSIRange.imsiRangeTo;

				if (dialogRangeFromValidation || dialogRangeToValidation) {
					this.imsiRangeOverlapError = {
						level: 'WARNING',
						message: this.$t('app.error.IMSI_RANGE_OVERLAP', {
							crName: this.changeRequest.name,
							imsiRangeFrom: existingIMSIRange.imsiRangeFrom,
							imsiRangeTo: existingIMSIRange.imsiRangeTo,
						}),
					};
					this.loadingExistingImsiOverlap = false;
					return;
				}
			});

			await this.validateImsiRange(
				dialogValues.entity.imsiRangeFrom,
				dialogValues.entity.imsiRangeTo
			);
		}
	}

	public openItaTypeChangeModal() {
		this.itaTypeChangeModal = true;
	}

	public confirmItaChange() {
		const pricePlans = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);
		const imsiSettings = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_IMSI);
		this.$store.dispatch('changeRequest/deleteChangeSetActionBulk', [
			...pricePlans,
			...imsiSettings,
		]);

		this.$store.dispatch('pricing/setITAType', this.newItaType);
		this.newItaType = '';
		this.itaTypeChangeModal = false;
	}

	public cancelItaChange() {
		const form: any = this.$refs.itaImsiSettingsForm;
		form?.simpleSetter('itaType', this.getITAType);
		this.newItaType = '';
		this.itaTypeChangeModal = false;
	}
}
</script>

<style scoped></style>
