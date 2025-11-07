<template>
	<div>
		<entity-data-table
			entity-headers-name="headersChangeRequestSLOPricePlan"
			:group-by="groupBy"
			:entities="computedSloPricePlans"
			:search="search"
			:loading="loading"
			:hideModifyActions="isDisableActions"
			:edit-permission-key="PP_SLO_MODIFY"
			:delete-permission-key="PP_SLO_MODIFY"
			:rollback-permission-key="PP_SLO_MODIFY"
			:tab-restriction="TAB_RESTRICTION_SLO_PRICING"
			@searchInput="handleSearchInput"
			@initEditingOfEntity="handleOpenDialog"
			@initRemovalOfEntity="handleDeleteSLOPricePlan"
			@initRollbackOfEntity="handleRollbackEntity"
			:row-errors="errorArray"
		>
			<template v-slot:custom.tariffdesc="{ entity }">
				<span
					:class="`${!isEditLocked ? 'tmo-hyperlink' : ''}`"
					@click="handleOpenDialog(entity)"
					>{{ entity.tariffdesc }}</span
				>
			</template>
			<template v-slot:tableHeader>
				<entity-secure-button
					:permission-key="PP_SLO_ADD"
					:tab-restriction="TAB_RESTRICTION_SLO_PRICING"
					:disabled="isDisableActions"
					:label="$t('app.buttonNames.tmo.NEW_SLO_PRICE_PLAN')"
					icon-embedded="mdi-plus"
					color="primary"
					@click="handleOpenDialog"
				/>
			</template>
		</entity-data-table>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'SloPricePlanFormComponent',
	components: {
		EntitySecureButton,
		EntityDataTable,
	},
	props: {
		errorArray: {
			type: Array,
		},
	},
	data() {
		return {
			search: null,
			PP_SLO_MODIFY: PERMISSION_KEYS_ENUM.PP_SLO_MODIFY,
			PP_SLO_ADD: PERMISSION_KEYS_ENUM.PP_SLO_CREATE,
			TAB_RESTRICTION_SLO_PRICING: TAB_RESTRICTION_KEYS.SLO_PRICING,
			sloList: [],
			loading: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadsByAction',
			'getCurrentPartner',
			'hasChangeSetCurrentEntity',
			'isDecommissionPartner',
			'isImsiRealTime',
		]),
		...mapGetters('permission', ['isEditLocked']),
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		computedSloPricePlans() {
			let updatedSloList = [...this.sloList];
			let changeSetSloList =
				cloneDeep(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN)) ?? [];
			let exceptChangeSetIds = [];
			changeSetSloList.forEach((action) => {
				action.tariffdesc = action?.pricePlanName;
				action.category = TABLE_CATEGORIES.NEW;
				updatedSloList = updatedSloList.map((partnerSLO) => {
					partnerSLO.category = TABLE_CATEGORIES.EXISTING;
					partnerSLO.hideDeleteBtn = true;
					if (action.id === partnerSLO.id) {
						partnerSLO.edited = true;
						exceptChangeSetIds.push(action.id);
						return { ...partnerSLO, ...action, category: TABLE_CATEGORIES.EXISTING };
					}
					return partnerSLO;
				});
			});

			changeSetSloList = changeSetSloList.filter((tlo) => !exceptChangeSetIds.includes(tlo.id));

			updatedSloList.forEach((partnerSLO) => {
				partnerSLO.tariffdesc = partnerSLO?.tariffdesc;
				partnerSLO.hideDeleteBtn = true;
				partnerSLO.category = TABLE_CATEGORIES.EXISTING;
				partnerSLO.sloName = partnerSLO?.sloname;
				partnerSLO.id = partnerSLO?.id;
				partnerSLO.edited = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE
				).some(
					(sloChange) => sloChange.id === partnerSLO.id && sloChange.ppaId === partnerSLO.ppaID
				);
				partnerSLO.pricePlanName = partnerSLO?.tariffdesc;
				partnerSLO.displayOnInvoice = partnerSLO?.invoicedisplayboo;
				partnerSLO.prorateMRC = partnerSLO?.prorateflag;
				partnerSLO.mrc = partnerSLO?.ppaCharge;
				partnerSLO.validFrom = partnerSLO?.ppastartdat;
				partnerSLO.pricePlanCategory = {
					id: partnerSLO?.ppaCategory,
					name: partnerSLO?.ppaCategory,
				};
				partnerSLO.sloPricingType = { id: partnerSLO?.slotype, name: partnerSLO?.slotype };
				partnerSLO.taxCategory = { id: partnerSLO?.ppaTaxCode, name: partnerSLO?.ppaTaxCode };
			});

			return [...changeSetSloList, ...updatedSloList];
		},
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
	},
	created() {
		if (this.getCurrentPartner) this.fetch();
	},
	methods: {
		async fetch() {
			this.loading = true;
			try {
				const { data: entity } = await RepositoryFactory.get('repoSloPricePlan').getSloPricePlan(
					this.getCurrentPartner?.id
				);
				this.sloList = entity;
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.loading = false;
			}
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async handleOpenDialog(entity) {
			await this.$store.dispatch('pricing/setModifyPricePlan', entity?.hideDeleteBtn ?? false);
			this.$emit('allSlosPricePlan', this.computedSloPricePlans);
			this.$emit('openSloPricingWizard', entity);
		},

		async handleRollbackEntity(entity) {
			await this.$store.dispatch('changeRequest/deleteSloRateAction', {
				action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
				id: entity.id,
				ppaId: entity.ppaID,
			});
			await this.$store.dispatch('pricing/removeSloRateItemsData', {
				type: PRICE_PLAN_TYPE.SLO_PRICING,
				id: entity.id,
				ppaId: entity.ppaID,
			});

			await this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},

		async handleDeleteSLOPricePlan(entity) {
			this.$store
				.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
					id: entity.id,
				})
				.then(async () => {
					await this.$store.dispatch('changeRequest/postChangeRequest', {
						id: this.getChangeRequest.id,
						entity: this.getChangeRequest,
					});
				});
		},
	},
};
</script>

<style scoped></style>
