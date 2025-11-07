<template>
	<entity-list
		ref="list"
		entity-name="Entity Test"
		entity-short-name="Entity Test"
		actions-no-disable
		non-version-actions
		:hide-title="hideTitle"
		item-no-delete
		entity-id-key="entityId"
		fetch-references
		custom-draft-tab
		disable-search
		permission-type="EntityTest"
		@dialogStatusChanged="dialogStatusChanged"
		@createInDraftTab="createInDraftTabHandler"
	>
		<template v-slot:entityCreationButtonAppend>
			<entity-secure-button
				:permission-type="enums.PERMISSIONS.PUBLISH_PRODUCTION_TEST"
				:label="$t('app.label.SEND_TO_PRODUCTION')"
				:disabled="!computedIsProductionTestPathFilled"
				:disabled-message="$t('app.error.PRODUCTION_TEST_PATH_REQUIRED')"
				color="primary"
				content-class="ml-2"
				@click="publishProductionTest"
			>
				<template v-slot:progress>
					<v-progress-circular
						v-if="publishProgress"
						indeterminate
						color="white"
						class="ml-2"
						size="15"
						width="1"
					/>
				</template>
			</entity-secure-button>
		</template>

		<template v-slot:entity-form="{ formEntity, action, requestClosureConfirmation }">
			<entity-test-form-component
				v-if="!deleteForm"
				:input-entity="formEntity"
				:action="action"
				@entityCreated="entityCreated"
				@entitySaved="entitySaved"
				@discard="discard"
				@update="requestClosureConfirmation(true)"
			/>
		</template>
		<template v-slot:customTableCol="{ entity }">
			<entity-value-render
				:entity="entity"
				:definition="{
					value: 'entityId',
					type: 'reference',
					referenceRepositoryName: 'repoEntity',
					link: true,
					linkTypeOverride: entity.entityType,
				}"
				fetch-reference
			/>
		</template>
	</entity-list>
</template>
<script>
import { v4 as uuidv4 } from 'uuid';
import EntityList from '@/components/commons/EntityList';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityTestFormComponent from '@/components/versioning/entity-test/EntityTestFormComponent';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'EntityTestView',
	components: {
		EntityTestFormComponent,
		EntityValueRender,
		EntityList,
		EntitySecureButton,
	},
	props: {
		hideTitle: Boolean,
	},
	data: () => ({
		deleteForm: false,
		publishProgress: false,
	}),
	computed: {
		...mapGetters('applicationState', {
			getLongAPICallTimeout: 'getLongAPICallTimeout',
		}),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		computedIsProductionTestPathFilled() {
			return !!this.getDefaultConfigurationValueByName('gitLabProductionTestPath');
		},
	},
	methods: {
		entityCreated(entity) {
			this.$refs.list.entityCreated(entity);
		},
		entitySaved(entity) {
			this.$refs.list.entitySaved(entity);
		},
		discard() {
			this.$refs.list.discardEntityDetailsDialog();
		},
		dialogStatusChanged(value) {
			this.deleteForm = !value;
		},
		createInDraftTabHandler() {
			let key = uuidv4();
			let events = {
				entityCreated: 'handleComplete',
				discard: 'handleCancel',
			};
			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'Entity Test',
					componentName: 'EntityTestFormComponent',
					componentKey: key,
					action: 'create',
					componentEvents: events,
				})
				.then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: key,
						},
					});
				});
		},
		publishProductionTest() {
			this.publishProgress = true;

			let publishPromise = this.axios.post('/catalog/rt/v1/productionTest/publish', null, {
				timeout: this.getLongAPICallTimeout * 1000,
			});

			publishPromise
				.then((_) => {
					EventBus.$emit('global-info', this.$t('app.notification.PRODUCTION_TEST_SUCCESS'));
				})
				.catch((error) => {
					EventBus.$emit('global-error', error.message);
				})
				.finally((_) => {
					this.publishProgress = false;
				});
		},
	},
};
</script>
