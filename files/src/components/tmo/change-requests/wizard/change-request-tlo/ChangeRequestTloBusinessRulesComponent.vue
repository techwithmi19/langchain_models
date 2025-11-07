<template>
	<v-tabs show-arrows class="elevation-0" color="primary">
		<v-tabs-slider color="primary" />

		<v-tab>{{ $t('app.tab.tmo.DEFAULT_RULES') }}</v-tab>
		<v-tab-item>
			<entity-data-table
				ref="businessTable"
				entity-headers-name="headersChangeRequestBusinessRules"
				:entities="entityList"
				:auto-inject-actions="false"
				:enableMultiEditing="true"
				:loading="loading"
				:selected-items="entityList"
				:disabledHeaderCheckbox="disabledHeaderCheckbox"
				:tab-restriction="TAB_RESTRICTION_BUSINESS_RULE"
				:isTextTruncate="true"
				:isMultiline="true"
				hide-refresh-button
				hide-column-filtering
				show-select
				item-no-edit
				hide-search-row
				hide-actions
			>
				<template v-slot:headerCheckbox>
					<v-checkbox
						v-model="disabledHeaderCheckbox"
						:disabled="disabledHeaderCheckbox"
						class="mt-4"
					></v-checkbox>
				</template>
			</entity-data-table>
		</v-tab-item>
	</v-tabs>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { isEmpty, isEqual, omit, cloneDeep } from 'lodash-es';

export default {
	name: 'ChangeRequestTloBusinessRulesComponent',
	components: {
		EntityDataTable,
	},
	props: {
		parentId: {
			type: String,
		},
		partnerSloConfigurationList: {
			type: Array,
			default: () => [],
		},
		sloList: {
			type: Array,
			default: () => [],
		},
	},
	data() {
		return {
			entityList: [],
			partnerSlos: [],
			loading: false,
			disabledHeaderCheckbox: true,
			TAB_RESTRICTION_BUSINESS_RULE: TAB_RESTRICTION_KEYS.BUSINESS_RULES,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeRequest',
			'getChangeSetByActionAndParam',
			'getChangeSetPayloadByActionAndParentId',
			'getChangeSetPayloadsByAction',
			'getCurrentPartner',
		]),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		...mapGetters('offerings', ['getOfferingById', 'getOfferings']),
		isModifyMode() {
			// we have 2 offering modes: 1) create - you create new offering 2) modify - you modify existing partner offering
			return !!(this.parentId && this.getOfferingById(this.parentId));
		},
		businessRules() {
			return (
				this.getChangeSetPayloadByActionAndParentId(
					this.parentId,
					WIZARD_ACTIONS.UPSERT_BUSINESS_RULES
				)?.[0]?.payload ?? []
			);
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
	},
	watch: {
		sloList: {
			async handler(nextSlos) {
				const ids = nextSlos?.filter((el) => !el.deleted).map((el) => el.childProductOfferingId);
				const removeSloIdsList = nextSlos
					?.filter((el) => el.deleted)
					.map((el) => el.childProductOfferingId);
				const addSloIdsList =
					this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO)
						?.filter((slo) => slo?.isAdded)
						?.flatMap((slo) => slo.childProductOfferingId) ?? [];
				if (ids.length || removeSloIdsList.length || addSloIdsList.length) {
					const templateList =
						this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO)
							?.filter((slo) => ids.includes(slo.id))
							?.map((item) => {
								return { templateId: item.templateId, sloId: item.id, sloName: item.name };
							}) ?? [];
					this.loading = true;
					if (this.getOfferings.some((offering) => offering.id === this.parentId)) {
						await RepositoryFactory.get('repoTopLevelOfferingTemplate')
							.modifyBusinessList(ids, this.parentId, removeSloIdsList, addSloIdsList, templateList)
							.then(async ({ data: rules }) => {
								this.entityList = rules.map((el, index) => {
									return {
										...el,
										id: index,
										slo: this.checkSlo(el.slo, addSloIdsList),
										isSelected: true,
										hideDeleteBtn: true,
										disableRow: true,
										deleted: el?.type === 'Requires' ? false : this.isRowDeleted(el.slo),
									};
								});
								if (this.parentId && this.isChangeValue(nextSlos, rules)) {
									this.saveBusinessAction(
										rules.map((el) => ({
											...el,
											slo: this.checkSlo(el.slo, addSloIdsList),
										}))
									);
								}
								this.loading = false;
							})
							.finally(() => {
								this.$refs?.businessTable?.updatedSelected(this.entityList);
							});
					} else {
						await RepositoryFactory.get('repoTopLevelOfferingTemplate')
							.listBusinessList(ids, templateList)
							.then(async ({ data: rules }) => {
								this.entityList = rules.map((el, index) => {
									return {
										...el,
										id: index,
										slo: el.slo,
										isSelected: true,
										hideDeleteBtn: true,
										deleted: el?.type === 'Requires' ? false : this.isRowDeleted(el.slo),
										disableRow: true,
									};
								});
								if (this.parentId && this.isChangeValue(nextSlos, rules)) {
									this.saveBusinessAction(rules);
								}
								this.loading = false;
							})
							.finally(() => {
								this.$refs?.businessTable?.updatedSelected(this.entityList);
							});
					}
				}
			},
			deep: true,
			immediate: true,
		},
	},
	mounted() {
		if (this.partnerSloConfigurationList.length) {
			this.partnerSlos = cloneDeep(this.partnerSloConfigurationList);
		}
	},
	methods: {
		async saveBusinessAction(rules) {
			if (rules?.length) {
				if (isEmpty(this.businessRules?.businessRulesInfo)) {
					await generateUniqueId().then(async (id) => {
						const action = {
							action: WIZARD_ACTIONS.UPSERT_BUSINESS_RULES,
							payload: {
								id: id,
								businessRulesInfo: rules,
								parentId: this.parentId,
							},
						};
						this.$store.dispatch('changeRequest/addToChangeSet', action);
					});
				} else {
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BUSINESS_RULES,
						payload: {
							id: this.businessRules?.id,
							businessRulesInfo: rules,
							parentId: this.parentId,
						},
					});
				}
			} else {
				if (!isEmpty(this.businessRules?.businessRulesInfo)) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BUSINESS_RULES,
						id: this.businessRules?.id,
					});
				}
			}
		},
		checkSlo(slo, addSlos) {
			return slo.map((el) => {
				if (!addSlos.includes(el.id) && el.operation === 'added') {
					return { id: el.id, name: el.name };
				}
				return el;
			});
		},
		isRowDeleted(slos) {
			return this.isModifyPartner
				? !(slos.filter((slo) => slo?.operation !== 'removed')?.length > 1)
				: false;
		},
		isChangeValue(nextSlos, rules) {
			if (this.partnerSlos.length) {
				const nextSlosFormat = nextSlos.map((el) => omit(el, ['disabled']));
				return (
					!isEqual(nextSlosFormat, this.partnerSlos) &&
					!isEqual(rules, this.businessRules.businessRulesInfo)
				);
			}

			return !isEqual(rules, this.businessRules.businessRulesInfo);
		},
	},
};
</script>

<style scoped>
.mt-4 {
	margin-top: -4px !important;
}
</style>
