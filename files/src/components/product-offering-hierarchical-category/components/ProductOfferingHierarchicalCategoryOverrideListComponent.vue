<template>
	<div v-frag>
		<entity-list
			permission-type="ProductOfferingHierarchicalCategoryOverride"
			:parent-entity="productOfferingHierarchicalCategory"
			:parent-entity-id="productOfferingHierarchicalCategory.id"
			:parent-entity-change-request-id="productOfferingHierarchicalCategory.changeRequestId"
			parent-entity-id-key="productOfferingHierarchicalCategoryId"
			entity-type="temporal"
			item-no-edit
			allow-add-sub-entity-to-active-parent
			:default-values="{ hierarchicalCategoryId: productOfferingHierarchicalCategory.id }"
			:card-wrapper="false"
			disable-search
			:enable-advanced-filters="false"
			:pre-filter-query="`hierarchicalCategoryId==${productOfferingHierarchicalCategory.id}`"
		>
			<template
				#entity-form="{
					formEntity,
					action,
					parentEntityId,
					parentEntityIdKey,
					entityRepositoryName,
					entityCreated,
					permissionType,
					discardEntityDetailsDialog,
					requestClosureConfirmation,
				}"
			>
				<entity-form
					:action-override="action"
					details-fields-name="formProductOfferingHierarchicalCategoryOverrideCreate"
					:default-values="{ hierarchicalCategoryId: productOfferingHierarchicalCategory.id }"
					:input-entity="formEntity"
					:parent-entity-id-key="parentEntityIdKey"
					:parent-entity-id="parentEntityId"
					:permission-type="permissionType"
					@entityCreated="entityCreated"
					@entityCreationDelegate="createOverride($event, entityCreated, entityRepositoryName)"
					@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity(discardEntityDetailsDialog)"
					@entity-updated="requestClosureConfirmation(true)"
				>
					<template
						v-slot:custom.overrideContextKeyId="{
							disabled,
							readonly,
							dense,
							outlined,
							filled,
							rounded,
							backgroundColor,
						}"
					>
						<entity-form-field
							:value="productOfferingId"
							:form-field="{
								value: 'productOfferingId',
								text: 'Context Top Offering',
								type: 'reference',
								referenceRepositoryName: 'repoProductOfferingTLO',
								referenceName: 'productOffering',
								referenceType: 'ProductOffering',
							}"
							:disabled="disabled"
							:filled="filled"
							:read-only="readonly"
							:outlined="outlined"
							:background-color="backgroundColor"
							:rounded="rounded"
							:dense="dense"
							@change="setProductOffering($event)"
						/>
					</template>
				</entity-form>
			</template>

			<template v-slot:customTableCol="{ entity, customHeader }">
				<template v-if="customHeader.value === 'productOffering'">
					<promise-renderer-with-cache
						repository-name="repoProductOfferingContextKey"
						:entity-id="entity['overrideContextKeyId']"
						:entity-change-request-id="entity['changeRequestId']"
					>
						<template v-slot:result="{ value }">
							<promise-renderer-with-cache
								repository-name="repoProductOffering"
								:entity-id="value['productOfferingId']"
								:entity-change-request-id="value['changeRequestId']"
							>
								<template v-slot:result="{ value }">
									<entity-router-link :entity="value" :title="value.name" />
								</template>
							</promise-renderer-with-cache>
						</template>
					</promise-renderer-with-cache>
				</template>
			</template>
		</entity-list>
	</div>
</template>

<script>
import EntityList from '../../commons/EntityList';
import EntityForm from '@/components/commons/EntityForm';
import EntityFormField from '@/components/commons/EntityFormField';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import EntityRouterLink from '@/components/commons/EntityRouterLink';

export default {
	name: 'ProductOfferingHierarchicalCategoryOverrideListComponent',
	components: {
		EntityRouterLink,
		PromiseRendererWithCache,
		EntityFormField,
		EntityForm,
		EntityList,
	},
	props: {
		productOfferingHierarchicalCategory: Object,
	},
	data() {
		return {
			productOfferingContextKey: null,
			productOfferingId: null,
		};
	},

	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	methods: {
		createOverride(entity, entityCreated, entityRepositoryName) {
			RepositoryFactory.get('repoProductOfferingContextKey')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequest.id,
					parentId: this.productOfferingId,
				})
				.then((responseContextKey) => {
					if (responseContextKey && responseContextKey.data) {
						if (responseContextKey.data.length > 0) {
							let tempContextKey = responseContextKey.data[0];
							if (tempContextKey) {
								this.productOfferingContextKey = tempContextKey;
								let localEntity = Object.assign(entity, {
									overrideContextKeyId: this.productOfferingContextKey.id,
								});
								RepositoryFactory.get(entityRepositoryName)
									.create(localEntity)
									.then((response) => {
										entityCreated(response.data);
									})
									.catch((error) => {
										EventBus.$emit('global-error', error);
									});
							}
						} else {
							EventBus.$emit('global-error', 'Context Key not found');
						}
					}
				})
				.catch((error) => {
					this.productOfferingContextKey = null;
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.productOfferingId = null;
				});
		},
		actionDiscardCreateEditEntity(discardEntityDetailsDialog) {
			this.productOfferingId = null;
			discardEntityDetailsDialog();
		},

		setProductOffering(event) {
			this.productOfferingId = event;
		},
	},
};
</script>

<style scoped></style>
