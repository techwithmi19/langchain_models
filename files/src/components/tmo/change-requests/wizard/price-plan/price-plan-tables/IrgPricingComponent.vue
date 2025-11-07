<template>
	<div>
		<entity-data-table
			entity-headers-name="headersChangeRequestIrgPricing"
			hide-search-row
			:entities="upsertIrpgs"
			:edit-permission-key="CONFIGURE_IRG"
			:loading="dataLoading"
			:tab-restriction="TAB_RESTRICTION_IRG"
			:rollback-permission-key="CONFIGURE_IRG"
			@initEditingOfEntity="handleInitEntity"
			@initRollbackOfEntity="showEntityRevertDialog"
		>
		</entity-data-table>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="discardedItem"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-delete-button-label="$t('app.label.DISCARD')"
			@disapprove-deletion="closeEntityRevertDialog"
			@entityDeleteDelegate="rollbackChanges"
		/>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import { forEach, isEmpty } from 'lodash-es';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { namespace } from 'vuex-class';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { EventBus } from '@/plugins/event-bus';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');

@Component({
	components: { EntityDataTable, EntityDelete },
})
export default class IrgPricingComponent extends Vue {
	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	public hasChangeSetCurrentEntity!: any;
	public CONFIGURE_IRG = PERMISSION_KEYS_ENUM.CONFIGURE_IRG;
	public discardedItem = null;
	public entityRevertDialog = false;
	public dataLoading = false;
	public entities = [];
	public TAB_RESTRICTION_IRG: string = TAB_RESTRICTION_KEYS.IRG_PRICING;

	@changeRequest.Getter
	getCurrentPartner!: any;

	get upsertIrpgs() {
		let irgs = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_IRG) ?? [];

		if (!isEmpty(irgs) && !isEmpty(this.entities)) {
			irgs = irgs.filter(
				(data) => this.entities.filter((eIrgs: any) => eIrgs.id !== data.id).length
			);
		}
		const newIrpgs = irgs
			.filter((data) => !this.entities?.find((partnerIrgs: any) => partnerIrgs.id === data.id))
			.map((el) => ({
				...el.brpsTerms?.[0],
				id: el.id,
				irgRatingTariff: this.getCurrentPartner.name + el.eventType + el.irg,
				edited: this.hasChangeSetCurrentEntity(el.id),
				category: TABLE_CATEGORIES.NEW,
			}));

		if (!isEmpty(this.entities)) {
			const existingIrgs = this.entities?.map((el: any) => ({
				...el,
				irgRatingTariff: this.getCurrentPartner.name + ' - ' + el.eventType + ' - ' + el.irg,
				category: TABLE_CATEGORIES.EXISTING,
				edited: this.hasChangeSetCurrentEntity(el.id),
				hideDeleteBtn: true,
			}));
			return [...existingIrgs, ...newIrpgs];
		}
		return newIrpgs;
	}

	created() {
		this.fetchModifyOneTimeCharge();
	}

	handleInitEntity(data) {
		this.$emit('navigateToIrgPricingWizard', data);
	}

	showEntityRevertDialog(entity) {
		this.discardedItem = { ...entity, name: entity.irgRatingTariff };
		this.entityRevertDialog = true;
	}

	closeEntityRevertDialog() {
		this.entityRevertDialog = false;
		this.discardedItem = null;
	}

	async fetchModifyOneTimeCharge() {
		if (!isEmpty(this.getCurrentPartner)) {
			try {
				this.dataLoading = true;
				const { data: irgs } = await RepositoryFactory.get('repoIrgPricing').getIrgRates(
					this.getCurrentPartner?.id
				);
				let newEntities = [];
				Object.values(irgs)?.forEach((el: any) => {
					newEntities = newEntities.concat(el.flat(1));
				});
				this.entities = newEntities;
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.dataLoading = false;
			}
		}
	}

	rollbackChanges(entity) {
		const deleteIrg = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_IRG).find(
			(deleted) => deleted.id === entity.id
		);
		if (deleteIrg?.id) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.DELETE_IRG,
				id: deleteIrg.id,
			});
		}

		const updateIrg = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_IRG).find(
			(updated) => updated.id === entity.id
		);
		if (updateIrg?.id) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_IRG,
				id: updateIrg.id,
			});
		}

		this.closeEntityRevertDialog();
		this.handlePostChangeRequest();
	}

	handlePostChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest.id,
			entity: this.getChangeRequest,
		});
	}
}
</script>

<style scoped></style>
