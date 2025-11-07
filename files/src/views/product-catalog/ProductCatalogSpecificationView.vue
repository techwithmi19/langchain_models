<template>
	<v-container v-if="productCatalogSpecification" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<span class="headline">{{ productCatalogSpecification.name }}</span>
				<versioning-change-request-chips
					:change-request-id="changeRequestId"
					:display-change-request="true"
					:display-baseline="true"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<v-card elevation="1">
							<v-card-text>
								<entity-form
									details-fields-name="formProductCatalogSpecification"
									entity-repository-name="repoProductCatalogSpecification"
									:input-entity="productCatalogSpecification"
									@entitySaved="entitySaved"
								/>
							</v-card-text>
						</v-card>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';

export default {
	name: 'ProductCatalogSpecificationView',
	components: {
		VersioningChangeRequestChips,
		EntityViewLoader,
		EntityForm,
	},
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
			productCatalogSpecification: null,
		};
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.productCatalogSpecification,
		});
	},
	methods: {
		entityDetailsUpdated(entity) {
			this.productCatalogSpecification = entity;
		},
		fetch() {
			let promise = RepositoryFactory.get('repoProductCatalogSpecification').get(
				this.id,
				this.changeRequestId
			);
			promise
				.then((response) => {
					this.productCatalogSpecification = response.data[0];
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
