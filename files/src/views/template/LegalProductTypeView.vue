<template>
	<v-container v-if="legalProductType" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="legalProductType" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs v-model="tab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formLegalProductType"
										entity-repository-name="repoLegalProductType"
										:input-entity="legalProductType"
										permission-type="LegalProductType"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.TAX_ALTERATIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="legalProductType"
										ref="priceTaxAlterationList"
										entity-name="Price Tax Alteration"
										entity-short-name="Price Tax Alteration"
										permission-type="ProdOfferingPriceTaxAlteration"
										entity-type="immutable"
										disable-router-link
										:parent-entity-id="legalProductType.id"
										:parent-entity-change-request-id="legalProductType.changeRequestId"
										:card-wrapper="false"
										:table-no-padding="true"
										parent-entity-id-key="legalProductTypeId"
										allow-add-sub-entity-to-active-parent
										:show-title="false"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon>
									</span>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="legalProductType"
										entity-repository-name="repoLegalProductType"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'LegalProductTypeView',
	components: {
		EntityList,
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityForm,
		EntityLocalizationForm,
	},
	mixins: [EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			tab: 0,
			panels: [0, 1],
			showGraph: true,
			legalProductType: null,
			repositoryPC: RepositoryFactory.get('repoLegalProductType'),
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
	},
	watch: {
		id() {
			this.fetch();
		},
	},

	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			let promise = this.repositoryPC.get(this.id, this.changeRequestId);
			promise
				.then((response) => {
					this.legalProductType = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySaved() {
			this.fetch();
		},
	},
};
</script>

<style scoped></style>
