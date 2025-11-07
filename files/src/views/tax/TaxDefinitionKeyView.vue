<template>
	<v-container v-if="taxDefinitionKey" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="taxDefinitionKey"
					:enable-tags="false"
					@entityTagsUpdated="fetch"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-expansion-panels v-model="panels" multiple>
					<v-expansion-panel>
						<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
						<v-expansion-panel-content>
							<entity-form
								details-fields-name="formTaxDefinitionKey"
								entity-repository-name="repoTaxDefinitionKey"
								permission-type="TaxDefinitionKey"
								:input-entity="taxDefinitionKey"
								@entitySaved="entitySaved"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>
					<v-expansion-panel>
						<v-expansion-panel-header>{{ $t('app.tab.TAX_VALUES') }}</v-expansion-panel-header>
						<v-expansion-panel-content>
							<entity-list
								v-if="taxDefinitionKey && taxDefinitionKey.id"
								ref="taxDefinitionItemList"
								entity-name="Tax Value"
								entity-short-name="Tax Value"
								entity-type-name="TaxDefinitionItem"
								permission-type="TaxDefinitionItem"
								disable-router-link
								entity-type="temporal"
								:parent-entity-id="taxDefinitionKey.id"
								:parent-entity-change-request-id="taxDefinitionKey.changeRequestId"
								parent-entity-id-key="taxDefinitionKeyId"
								allow-add-sub-entity-to-active-parent
								:show-title="false"
								:table-no-padding="true"
								:card-wrapper="false"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>
				</v-expansion-panels>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import EntityForm from '@/components/commons/EntityForm';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'TaxDefinitionKeyView',
	components: {
		EntityList,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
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
			panels: [0, 1],
			showGraph: true,
			taxDefinitionKey: null,
			repositoryPC: RepositoryFactory.get('repoTaxDefinitionKey'),
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	watch: {
		id: {
			handler(value) {
				this.fetch();
			},
			immediate: false,
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.taxDefinitionKey,
		});
	},
	methods: {
		fetch() {
			let promise = this.repositoryPC.get(this.id, this.changeRequestId);
			promise
				.then((response) => {
					this.taxDefinitionKey = response.data[0];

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
