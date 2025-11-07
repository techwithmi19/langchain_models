<template>
	<div class="change-request-slo-configuration-right-panel-component">
		<v-navigation-drawer
			v-model="panelState"
			class="d-flex flex-column"
			fixed
			right
			floating
			temporary
			clipped
			width="400"
		>
			<div
				class="change-request-slo-configuration-right-panel-component__header d-flex align-center justify-space-between px-6 py-5"
			>
				<dashboard-view-header :title-override="$t('app.buttonNames.tmo.ADD_SLO')" />
				<v-btn
					icon
					name="quick-access-panel-close"
					aria-label="quick-access-panel-close"
					@click="panelState = false"
				>
					<v-icon>{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</div>
			<div class="change-request-slo-configuration-right-panel-component__content px-6">
				<entity-banner
					v-if="!checkIrg"
					class="mb-2"
					:banner-text="$t('app.error.IRG_SEQUENCE_WARNING')"
					:icon="globalIcons.label.alert"
					:icon-color="'#FFB02E'"
					:banner-color="'#FFF4CC'"
					banner-width="100%"
				/>
				<entity-list-field
					v-model="selectValue"
					:label="$t('app.tab.tmo.SLO_CATEGORY')"
					:items="filterCategoryBytemplate"
					item-text="name"
					item-value="id"
					filled
					rounded
					dense
					clearable
					@input="handleChangeSelect"
				/>
				<v-text-field
					v-model="search"
					class="pt-2"
					:label="$t('app.label.SEARCH')"
					:append-icon="globalIcons.actions.magnify"
					persistent-hint
					clearable
					filled
					rounded
				/>
				<div class="change-request-slo-configuration-right-panel-component__content-list">
					<v-list-item-group v-model="selectedSloList" multiple>
						<v-list-item v-for="sloItem of sloList" :key="sloItem.id" class="px-3" :value="sloItem">
							<template v-slot:default="{ active }">
								<v-list-item-icon class="ma-0">
									<v-checkbox
										:input-value="checkSelectedEntities(sloItem.id) ? true : active"
										:disabled="checkSelectedEntities(sloItem.id)"
									></v-checkbox>
								</v-list-item-icon>
								<v-list-item-content>
									<v-list-item-title>
										<span>{{ sloItem.name }}</span>
									</v-list-item-title>
									<v-list-item-subtitle>
										<span>{{ sloItem.description }}</span>
									</v-list-item-subtitle>
								</v-list-item-content>
							</template>
						</v-list-item>
						<v-list-item v-if="showLoadMore" class="px-3" ripple>
							<div v-observe-visibility="handleVisibilityChange">
								<v-list-item-content>
									<v-list-item-title class="d-flex flex-row justify-center">
										<span>{{ $t('app.label.LOAD_MORE') }}</span>
									</v-list-item-title>
								</v-list-item-content>
							</div>
						</v-list-item>
					</v-list-item-group>
				</div>
			</div>
			<div
				class="change-request-slo-configuration-right-panel-component__actions px-6 py-5 d-flex align-center"
			>
				<entity-creation-button
					permission-type="ChangeRequest"
					:label="$t('app.label.ADD')"
					@click="addSloToTable"
				/>
			</div>
		</v-navigation-drawer>
	</div>
</template>

<script>
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityListField from '@/components/commons/EntityListField';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { SLO_CATEGORY_TYPE } from '@/utils/mixins/enums/tmo/common-constants';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import {
	NBIOT_TLO,
	NBIOT_SlO,
	NBIOT_SlO_ANNUAL,
	NBIOT_SlO_MONTHLY,
} from '@/utils/mixins/enums/tmo/nbiot';
import { mapGetters } from 'vuex';
import { isEmpty } from 'lodash-es';
import EntityBanner from '@/components/commons/EntityBanner';

export default {
	name: 'ChangeRequestSloConfigurationRightPanelComponent',
	components: { DashboardViewHeader, EntityCreationButton, EntityListField, EntityBanner },
	props: {
		showPanel: {
			type: Boolean,
		},
		selectedTemplate: {
			type: Object,
		},
		parentId: {
			type: String,
		},
		selectedEntities: {
			type: Array,
		},
	},
	data() {
		return {
			panelState: false,
			selectValue: {},
			search: null,
			limit: 10,
			offset: 0,
			totalCount: 0,
			filter: null,
			categoryList: [
				{ id: SLO_CATEGORY_TYPE.NEWLY_CREATED_SLO, name: SLO_CATEGORY_TYPE.NEWLY_CREATED_SLO },
			],
			sloList: [],
			selectedSloList: [],
			checkIrg: true,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getActionsByName', 'getChangeSetPayloadsByAction']),
		...mapGetters('offerings', ['getOfferings']),
		fetchNewlyCreatedSLO() {
			let filterTemplate = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO);
			if (this.selectedTemplate?.id === NBIOT_TLO.NB_ANNUAL_TEMPLATE) {
				return filterTemplate.filter((el) => NBIOT_SlO_ANNUAL.includes(el.templateId));
			}
			if (this.selectedTemplate?.id === NBIOT_TLO.NB_MONTHLY_TEMPLATE) {
				return filterTemplate.filter((el) => NBIOT_SlO_MONTHLY.includes(el.templateId));
			}
			return filterTemplate.filter(
				(el) => ![...NBIOT_SlO_MONTHLY, ...NBIOT_SlO_ANNUAL].includes(el.templateId)
			);
		},
		showLoadMore() {
			return this.offset + 10 <= this.totalCount;
		},
		filterCategoryBytemplate() {
			if (
				this.selectedTemplate &&
				[NBIOT_TLO.NB_MONTHLY_TEMPLATE, NBIOT_TLO.NB_ANNUAL_TEMPLATE].includes(
					this.selectedTemplate.id
				)
			) {
				const filterCategory =
					this.selectedTemplate.id === NBIOT_TLO.NB_ANNUAL_TEMPLATE
						? NBIOT_TLO.NB_MONTHLY_SLO
						: NBIOT_TLO.NB_ANNUAL_SLO;
				return this.categoryList.filter((el) => el.id != filterCategory);
			}
			return this.categoryList.filter(
				(el) => el.id != NBIOT_TLO.NB_MONTHLY_SLO && el.id != NBIOT_TLO.NB_ANNUAL_SLO
			);
		},
	},
	watch: {
		showPanel(value) {
			if (value) {
				this.selectedSloList = this.selectedSloList.filter((selectedSlo) =>
					this.selectedEntities.some((slo) => selectedSlo?.id === slo?.childProductOfferingId)
				);
				if (this.sloList.length === 0) {
					this.sloList = [...this.fetchNewlyCreatedSLO];
					this.fetch();
				}
				this.panelState = true;
			}
		},
		panelState(value) {
			if (!value) this.$emit('closePanel');
		},
		search(newValue) {
			if (
				(newValue && newValue.length >= 3) ||
				newValue === null ||
				newValue === undefined ||
				newValue === ''
			) {
				this.sloList = [];
				this.offset = 0;
			}
			if (this.offset === 0) {
				this.sloList =
					newValue?.length >= 3
						? [...this.searchInNewlyCreatedSLO(newValue)]
						: [...this.fetchNewlyCreatedSLO];
				this.fetch();
			}
		},
		offset() {
			if (this.filter === SLO_CATEGORY_TYPE.NEWLY_CREATED_SLO) return;
			this.fetch();
		},
	},
	mounted() {
		RepositoryFactory.get('repoOfferingCategory')
			.getAll()
			.then((response) => {
				this.categoryList = [...this.categoryList, ...response.data];
			});
	},
	methods: {
		searchInNewlyCreatedSLO(searchKey) {
			return this.fetchNewlyCreatedSLO.filter(
				(slo) => slo.name.includes(searchKey) || slo.offerId.includes(searchKey)
			);
		},
		fetch() {
			RepositoryFactory.get('repoSecondLevelOffering')
				.listCategories({
					limit: this.limit,
					offset: this.offset,
					search: this.search,
					filter: this.filter,
					templateId: this.selectedTemplate?.id,
				})
				.then(({ data, headers }) => {
					this.totalCount = Number.parseInt(headers['x-total-count']);
					const filteredList = data.filter(
						(data) => !this.sloList.some((slo) => slo.id === data.id)
					);
					this.sloList.push(...filteredList);
				});
		},
		handleChangeSelect() {
			this.sloList = [];
			if (this.selectValue === SLO_CATEGORY_TYPE.NEWLY_CREATED_SLO) {
				this.filter = SLO_CATEGORY_TYPE.NEWLY_CREATED_SLO;
			} else {
				this.filter = this.selectValue ? `categories=in=(${this.selectValue})` : null;
			}

			if (this.filter === null || this.filter === SLO_CATEGORY_TYPE.NEWLY_CREATED_SLO) {
				this.sloList = [...this.fetchNewlyCreatedSLO];
			}
			this.offset = 0;
		},
		handleVisibilityChange() {
			if (this.panelState) {
				this.offset = this.offset + this.limit;
			}
		},
		async addSloToTable() {
			const name = this.getOfferings.find(({ id }) => id === this.parentId)?.name;
			let allSlo = [];
			this.checkIrg = true;
			const sloList = this.selectedSloList.flatMap((slo) => slo.name);
			const entityList = this.selectedEntities.flatMap((slo) => slo.offeringId);
			this.checkIrg = sloList.every((item) => {
				const num = item.includes('IRG') ? item.slice(3) : 0;
				if (parseInt(num) > 1) {
					const irg = `IRG${num - 1}`;
					return sloList.includes(irg) || entityList.includes(irg);
				}
				return true;
			});
			if (!this.checkIrg) return;
			for (const slo of this.selectedSloList) {
				let sloAction = await this.addToStoreSlo(slo, name);
				if (!isEmpty(sloAction)) {
					allSlo.push(sloAction);
				}
			}
			await this.$store.dispatch('changeRequest/addToChangeSetBulk', allSlo);
			this.panelState = false;
		},
		async addToStoreSlo(slo, name) {
			const index = this.selectedSloList?.findIndex((x) => x.name === slo.name);
			const isOfferIdExist = this.selectedSloList
				?.slice(0, index)
				?.some((x) => x.offerId === slo.offerId);
			let sloAction = {};
			if (
				!isOfferIdExist &&
				!this.selectedEntities.some(
					(el) => el.childProductOfferingId === slo.id || el.offeringId === slo.offerId
				)
			) {
				await generateUniqueId().then(async (uniqueId) => {
					const action = {
						action: WIZARD_ACTIONS.UPSERT_SLO,
						payload: this.generateActionPayload(slo, uniqueId),
						name,
					};
					sloAction = action;
				});
			}
			return sloAction;
		},
		generateActionPayload(slo, id) {
			return {
				id,
				description: slo.description,
				defaultBehavior: false,
				parentProductOfferingId: this.parentId,
				childProductOfferingId: slo.id,
				mandatory: false,
				slo: slo.name,
				billable: slo.billable,
				offeringId: slo.offerId,
				isAdded: true,
			};
		},
		checkSelectedEntities(id) {
			return this.selectedEntities.some((el) => el.childProductOfferingId === id);
		},
	},
};
</script>

<style lang="scss" scoped>
.change-request-slo-configuration-right-panel-component {
	overflow: hidden;
	&__header {
		height: 72px;
	}
	&__content {
		height: calc(100% - 152px);
		overflow-y: auto;
	}
	&__actions {
		height: 80px;
		border-top: 1px solid #d5dce3;
	}
}
</style>
