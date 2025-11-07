<template>
	<div>
		<v-speed-dial fixed :right="right" :bottom="bottom">
			<template v-slot:activator>
				<v-btn fab large dark color="green darken-2">
					<v-icon>
						{{ globalIcons.actions.fastTrack }}
					</v-icon>
				</v-btn>
			</template>
			<v-menu left top offset-x nudge-left="10">
				<template v-slot:activator="{ on }">
					<v-btn small fab color="primary" dark v-on="on">
						<v-icon>
							{{ globalIcons.actions.add }}
						</v-icon>
					</v-btn>
				</template>
				<v-card elevation="1">
					<v-list>
						<entity-creation-button
							permission-type="ProductOffering"
							:label="$t('app.label.NEW_PRODUCT_OFFERING')"
							list
							@click="handleCreateNewProductOffering"
						/>
						<entity-creation-button
							permission-type="ProductOfferingTemplate"
							:label="$t('app.label.NEW_PRODUCT_OFFERING_TEMPLATE')"
							list
							@click="handleCreateNewProductOfferingTemplate"
						/>
					</v-list>
				</v-card>
			</v-menu>
			<v-btn small fab color="blue-grey" dark @click="navigateToSearch">
				<v-icon>
					{{ globalIcons.actions.search }}
				</v-icon>
			</v-btn>
		</v-speed-dial>
	</div>
</template>

<script>
import { ProductOfferingManagementUtils } from '@/components/product-offering/ProductOfferingManagementUtils';
import { ProductOfferingTemplateManagementUtils } from '@/components/product-offering-template/ProductOfferingTemplateManagementUtils';
import { EventBus } from '@/plugins/event-bus';
import EntityCreationButton from '@/components/commons/EntityCreationButton';

export default {
	name: 'ApplicationFastTrackActions',
	components: { EntityCreationButton },
	data() {
		return {
			fab: false,
			right: true,
			bottom: true,
		};
	},
	methods: {
		handleCreateNewProductOffering() {
			ProductOfferingManagementUtils.initCreateProductOffering({
				event: 'productOfferingCreated',
			});
		},
		handleCreateNewProductOfferingTemplate() {
			ProductOfferingTemplateManagementUtils.initCreateProductOfferingTemplate({
				event: 'productOfferingTemplateCreate',
			});
		},
		navigateToSearch() {
			this.$router.push({ name: 'global-search' }).then((result) => {
				EventBus.$emit('add-global-tab', {
					route: {
						name: result.name,
						fullPath: result.fullPath,
						meta: result.meta,
					},
					title: this.$t('app.label.SEARCH'),
					icon: 'mdi-magnify',
				});
			});
		},
	},
};
</script>

<style scoped></style>
