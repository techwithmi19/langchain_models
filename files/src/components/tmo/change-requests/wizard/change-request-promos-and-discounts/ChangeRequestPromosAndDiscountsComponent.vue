<template>
	<div>
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<entity-data-table
			entity-headers-name="headersChangeRequestPromosAndDiscounts"
			:entities="entities"
			:search="search"
			:loading="loading"
			:group-by="groupBy"
			:customFuseOptions="customFuseOptions"
			:hideModifyActions="isDisableActions"
			:add-button-permission-key="PROMOTION_CREATE"
			:delete-permission-key="PROMOTION_DELETE"
			:tab-restriction="TAB_RESTRICTION_PROMOTION"
			:edit-permission-key="PROMOTION_MODIFY"
			@initEditingOfEntity="handleInitEditOfEntity"
			@initRemovalOfEntity="handleInitRemovalOfEntity"
			@initRollbackOfEntity="showEntityRevertDialog"
			@searchInput="handleSearchInput"
		>
			<template v-slot:custom.promotionName="{ entity }">
				<span :class="'tmo-hyperlink'" @click="handleInitEditOfEntity(entity)">{{
					entity.promotionName
				}}</span>
			</template>
			<template v-slot:tableHeader>
				<entity-secure-button
					:label="$t('app.buttonNames.tmo.CREATE_PROMOTION')"
					:permission-key="PROMOTION_CREATE"
					:disabled="isCreatePromotionDisabled"
					:tab-restriction="TAB_RESTRICTION_PROMOTION"
					icon-embedded="mdi-plus"
					color="primary"
					@click="handleEntityCreate"
				/>
			</template>
		</entity-data-table>
		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="entityToDelete"
			@disapprove-deletion="handleDisapproveDeletion"
			@entityDeleteDelegate="handleEntityDeleteDelegate"
		/>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="discardedItem"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.DISCARD_TLO', { name: discardedItem?.promotionName })"
			:custom-delete-button-label="$t('app.label.DISCARD')"
			@disapprove-deletion="closeEntityRevertDialog"
			@entityDeleteDelegate="rollbackChanges"
		/>
	</div>
</template>

<script lang="ts">
import { Component, Emit, Prop, Vue, Watch } from 'vue-property-decorator';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import { EventBus } from '@/plugins/event-bus';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { cloneDeep } from 'lodash';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { namespace } from 'vuex-class';
import { TLO_OFFERING_NBIOT_TEMPLATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';

const changeRequest = namespace('changeRequest');
const permission = namespace('permission');
const config = namespace('config');
const offerings = namespace('offerings');
const promotion = namespace('promotion');

@Component({
	components: {
		TmoProgressLinear,
		EntityDataTable,
		EntitySecureButton,
		EntityDelete,
	},
})
export default class ChangeRequestPromosAndDiscountsComponent extends Vue {
	public discardedItem: any = null;
	public loading = false;
	public search: string | null = null;
	public entityRevertDialog = false;
	public entityDeleteDialog = false;
	public entityToDelete: any;
	public existingPromotions: any = [];

	public PROMOTION_CREATE: string = PERMISSION_KEYS_ENUM.PROMOTION_CREATE;
	public PROMOTION_MODIFY: string = PERMISSION_KEYS_ENUM.PROMOTION_MODIFY;
	public PROMOTION_DELETE: string = PERMISSION_KEYS_ENUM.PROMOTION_DELETE;

	public TAB_RESTRICTION_PROMOTION: string = TAB_RESTRICTION_KEYS.PROMOS_AND_DISCOUNTS;

	@Prop() readonly partner!: any;
	@Prop() readonly step!: any;

	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@permission.Getter
	public isEditLocked!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public hasChangeSetCurrentEntity!: any;

	@changeRequest.Getter
	public getChangeRequestLoading!: boolean;

	@changeRequest.Getter
	public isDecommissionPartner!: boolean;

	@changeRequest.Getter
	public isImsiRealTime!: boolean;

	@changeRequest.Getter
	public getCurrentStep!: number;

	@config.Getter
	public getSystemInfo!: any;

	@offerings.Getter
	public getOfferings!: any;

	@promotion.Getter
	private getAllPromotionNames!: any;

	get customFuseOptions(): any {
		return {
			threshold: 0,
		};
	}

	get isDisableActions() {
		return this.isImsiRealTime || this.isDecommissionPartner;
	}

	get isCreatePromotionDisabled(): boolean {
		const isITaPartner =
			this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.itaPartner ||
			this.getCurrentPartner?.itaPartner;

		if (this.isDisableActions) {
			return true;
		}

		if (isITaPartner && this.getSystemInfo?.itaPromoDisabled === 'true') {
			return true;
		}

		if (this.hasNbiotTlo && this.getSystemInfo?.nbiotPromoDisabled === 'true') {
			return true;
		}

		return false;
	}

	get stepLoading(): boolean {
		return this.getCurrentStep === 6 && this.getChangeRequestLoading;
	}

	get hasNbiotTlo(): boolean {
		const allPartnerTlos = [
			...(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? []),
			...this.getOfferings,
		];

		return (
			allPartnerTlos.filter(
				(el) =>
					[el.templateId, el.initialProductOffering].includes(
						TLO_OFFERING_NBIOT_TEMPLATE.MONTHLY
					) ||
					[el.templateId, el.initialProductOffering].includes(TLO_OFFERING_NBIOT_TEMPLATE.ANNUAL)
			)?.length > 0
		);
	}

	get entities() {
		const allChangeSetPromotions =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PROMOTION) ?? {};

		if (!allChangeSetPromotions?.length) return [...this.existingPromotions];

		const formattedChangeSetPromotionData = allChangeSetPromotions.map((promotion: any) => {
			if (promotion?.promotionInfo)
				return cloneDeep({
					...promotion?.promotionInfo,
					id: promotion.id,
					category: TABLE_CATEGORIES.NEW,
					promotionInvoiceDescription: promotion?.promotionInvoiceDescription,
				});

			return cloneDeep({ ...promotion, category: TABLE_CATEGORIES.NEW });
		});

		const formattedExistingPromotionData: any = [];
		const removeExistingPromotionIds: any = [];
		this.existingPromotions.forEach((promotion) => {
			const existingPromotionEditedData = formattedChangeSetPromotionData.find(
				(item) => item?.id === promotion?.id
			);
			if (existingPromotionEditedData) {
				removeExistingPromotionIds.push(promotion.id);
			}

			formattedExistingPromotionData.push({
				...promotion,
				...existingPromotionEditedData,
				category: TABLE_CATEGORIES.EXISTING,
				hideDeleteBtn: true,
				hideEditBtn:
					(this.getSystemInfo?.nbiotPromoDisabled === 'true' && this.hasNbiotTlo) ||
					(this.getSystemInfo?.itaPromoDisabled === 'true' && this.getCurrentPartner?.itaPartner),
				edited: this.hasChangeSetCurrentEntity(promotion.id),
			});
		});

		const formattedNewlyCreatedPromotionData = formattedChangeSetPromotionData.filter(
			(promotion) => !removeExistingPromotionIds.includes(promotion?.id)
		);

		this.$store.dispatch(
			'promotion/setAllPromotionNames',
			[...formattedNewlyCreatedPromotionData, ...formattedExistingPromotionData].map((promotion) =>
				promotion?.promotionName?.toLowerCase()
			)
		);

		return [...formattedNewlyCreatedPromotionData, ...formattedExistingPromotionData];
	}

	get groupBy() {
		return this.getCurrentPartner ? 'category' : undefined;
	}

	@Emit('navigateToPromosWizard')
	public navigateToPromosWizard(openPromos: boolean) {
		return openPromos;
	}
	@Emit('handleEditPromotionEvent')
	public setPromotionToBeEdited(entity) {
		return entity;
	}

	@Watch('step', { immediate: true })
	@Watch('partner', { immediate: true })
	getExistingPromotions() {
		if (this.step == 6 && this.partner && !this.existingPromotions?.length) {
			this.loading = true;
			RepositoryFactory.get('repoPromotion')
				.listPromotions(this.partner?.id)
				.then(({ data }) => {
					this.loading = false;
					this.existingPromotions = data.map((el) => {
						if (el.promotionName) {
							this.$store.dispatch('promotion/setAllPromotionNames', [
								...this.getAllPromotionNames,
								el.promotionName?.toLowerCase(),
							]);
						}
						return {
							...el,
							promotionStatus: {
								id: el.promotionStatus,
								name: el.promotionStatus,
							},
							priorityNum: {
								id: el.priorityNum,
								name: el.priorityNum,
							},
							hideEditBtn:
								(this.getSystemInfo?.nbiotPromoDisabled === 'true' && this.hasNbiotTlo) ||
								(this.getSystemInfo?.itaPromoDisabled === 'true' &&
									this.getCurrentPartner?.itaPartner),
							hideDeleteBtn: true,
						};
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		}
	}

	public async handleEntityCreate() {
		try {
			const id = await generateUniqueId();
			await this.$store.dispatch('changeRequest/setPromotionId', id);
			await Promise.all([this.$store.dispatch('changeRequest/setModifyPromotion', false)]);
			this.navigateToPromosWizard(true);
			this.setPromotionToBeEdited(null);
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	public getPromotionById(id) {
		RepositoryFactory.get('repoPromotion')
			.getPromotionById(this.partner?.id, id)
			.then(({ data }) => {
				if (
					data?.[0]?.hasOwnProperty('flatRateAmount') &&
					!data?.[0]?.flatRateAmount?.toString()?.includes('.')
				) {
					data[0].flatRateAmount = `${data[0].flatRateAmount.toString()}.00`;
				}
				if (
					data[0]?.chargeTypeRules?.length &&
					!data[0]?.chargeTypeRules[0]?.hasOwnProperty('eventTypeId')
				) {
					data[0].chargeTypeRules[0].eventTypeId = 0;
					data[0].chargeTypeRules[0].filters?.map((charge) => {
						charge.eventTypeId = charge.eventTypeId ?? 0;
					});
				}
				data[0].discountPercentage = data[0].percentage;
				data[0].campaignPeriod = data[0].assessmentStartDat ? true : false;
				data[0].campaignStartDate = data[0].assessmentStartDat;
				data[0].campaignEndDate = data[0].assessmentEndDat;
				this.setPromotionToBeEdited({
					...data[0],
					promotionStatus: { id: data[0]?.promotionStatus, name: data[0]?.promotionStatus },
					priorityNum: {
						id: data[0]?.priorityNum.toString(),
						name: data[0]?.priorityNum.toString(),
					},
				});
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}
	public showEntityRevertDialog(entity) {
		this.discardedItem = entity;
		this.entityRevertDialog = true;
	}
	public closeEntityRevertDialog() {
		this.discardedItem = null;
		this.entityRevertDialog = false;
	}
	rollbackChanges(entity) {
		this.$store.dispatch('changeRequest/deleteChangeSetAction', {
			action: WIZARD_ACTIONS.UPSERT_PROMOTION,
			id: entity.id,
		});

		this.closeEntityRevertDialog();
		this.postPricePlanConfiguration();
	}
	public handleSearchInput(searchString): void {
		this.search = searchString;
	}

	public async handleInitEditOfEntity(entity) {
		if (this.partner && entity.promotionId) {
			this.getPromotionById(entity?.promotionId);
		}
		await Promise.all([
			this.$store.dispatch('changeRequest/setPromotionId', entity?.id),
			entity?.promotionId
				? this.$store.dispatch('changeRequest/setModifyPromotion', true)
				: this.$store.dispatch('changeRequest/setModifyPromotion', false),
		]);
		this.navigateToPromosWizard(true);
		this.$store.dispatch('promotion/setCurrentStep', 0);
	}

	public handleInitRemovalOfEntity(entity): void {
		this.entityToDelete = entity;
		this.entityDeleteDialog = true;
	}

	public handleDisapproveDeletion(): void {
		this.entityDeleteDialog = false;
		this.entityToDelete = null;
	}

	handleEntityDeleteDelegate(entity) {
		this.$store
			.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_PROMOTION,
				id: entity?.id,
			})
			.then(() => {
				const deletedPromotionName = entity?.promotionName ?? entity?.promotionInfo?.promotionName;
				this.$store.dispatch('promotion/setAllPromotionNames', [
					...this.getAllPromotionNames.filter(
						(promotionName) => promotionName !== deletedPromotionName?.toLowerCase()
					),
				]);
				this.handleDisapproveDeletion();
				this.postPricePlanConfiguration();
			});
	}

	postPricePlanConfiguration() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest?.id,
			entity: this.getChangeRequest,
		});
	}
}
</script>

<style scoped></style>
