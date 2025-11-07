<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.EXPORT_PRODUCT_SPECIFICATIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<v-alert class="mb-4" type="info" color="winter_sky" text>
					<span class="black--text body-2">
						{{
							$t('app.label.EXPORT_MODE', {
								name: getReadableFetchMode,
							})
						}}
					</span>
				</v-alert>
				<entity-secure-button
					action="create"
					name="Export"
					:permission-type="enums.PERMISSIONS.PRODUCT_SPECIFICATION_EXPORT"
					color="primary"
					:label="$t('app.label.EXPORT')"
					@click="integrate"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.entity.PRODUCT_SPECS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					ref="specList"
					permission-type="ProductSpecification"
					:card-wrapper="false"
					table-no-padding
					entity-type="temporal"
					fetch-references
					temporal-entity-allow-delete-only-first-version
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.entity.PRODUCT_SPEC_CHARS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					ref="specCharList"
					entity-route-name="productSpecificationCharacteristics"
					permission-type="ProductCharacteristicSpecification"
					disable-router-link
					:card-wrapper="false"
					entity-type="immutable"
					table-no-padding
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { INTEGRATION_ENTITIES_PAYLOAD } from '@/components/dictionary/product-specification/model/IntegrationEntitiesRequest';
import { saveAs } from 'file-saver';
import { EventBus } from '@/plugins/event-bus';
import EntityList from '@/components/commons/EntityList';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

export default {
	name: 'SpecificationsListView',
	components: { EntitySecureButton, EntityList },
	data() {
		return {
			panels: [0, 1, 2],
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getReadableFetchMode: 'getReadableFetchMode',
		}),
	},
	methods: {
		integrate() {
			RepositoryFactory.get('repoRtCatalogIntegrationEntities')
				.integrate(INTEGRATION_ENTITIES_PAYLOAD, {
					syncMode: true,
					versioningInfo: false,
					fetchMode: this.getFetchMode,
					fetchModeId: this.getFetchModeId,
				})
				.then((response) => {
					let data = response.data;
					let blob = new Blob(data ? [JSON.stringify(data, null, 2)] : [], {
						type: 'application/json',
					});
					saveAs(
						blob,
						`product_PIM_${this.getFetchMode}_${this.$moment(new Date()).format('DD_MM_YYYY')}.json`
					);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
