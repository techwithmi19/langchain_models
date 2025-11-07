<template>
	<v-container fluid>
		<v-row>
			<v-col class="pa-0 ma-0">
				<entity-form
					ref="form"
					:details-fields-name="entityFormConfigName"
					:entity-form-config-name="entityFormConfigName"
					:entity-repository-name="entityRepositoryName"
					:permission-type="permissionType"
					:parent-entity-id="parentEntityId"
					:parent-entity-change-request-id="parentEntityChangeRequestId"
					:parent-entity-id-key="parentEntityIdKey"
					action-override="create"
					disable-controls
					@entity-updated-with-validators="updateLinksPatch"
				/>
			</v-col>
			<v-col>
				<template v-if="updating">
					{{ $t('app.label.LOADING') }}
				</template>
				<template v-else-if="linksPatchResult">
					<v-row>
						<v-col>
							{{ $t('app.label.ENTITY') }}
						</v-col>
						<v-col>
							{{ $t('app.label.STATUS') }}
						</v-col>
					</v-row>
					<vue-perfect-scrollbar :settings="scrollSettings" :style="`max-height: 95%`">
						<v-row v-for="result of linksPatchResult" :key="result.data.id" class="mt-2">
							<v-col>
								<promise-renderer-with-cache
									v-if="result.status === 201"
									:repository-name="computedRepoName"
									:entity-id="result.data[computedItemID]"
									:entity-change-request-id="result.data.changeRequestId"
								>
									<template v-slot:result="{ value }">
										<entity-router-link :entity="value" :title="value.name" />
									</template>
								</promise-renderer-with-cache>
								<promise-renderer-with-cache
									v-else
									:repository-name="computedRepoName"
									:entity-id="result.data"
									:entity-change-request-id="getSelectedChangeRequest.id"
								>
									<template v-slot:result="{ value }">
										<entity-router-link :entity="value" :title="value.name" />
									</template>
								</promise-renderer-with-cache>
							</v-col>
							<v-col>
								<v-chip v-if="result.status === 201" color="green" dark small>
									{{ $t('app.label.ADDED') }}
								</v-chip>
								<template v-else>
									<v-tooltip bottom>
										<template v-slot:activator="{ on }">
											<v-chip color="orange" dark small v-on="on">
												<template v-if="result.code === 'PIM-0022'">
													{{ $t('app.label.ALREADY_EXISTS') }}
												</template>
												<template v-else>
													{{ $t('app.label.ERROR') }}
												</template>
											</v-chip>
										</template>
										<span>
											{{ result.message }}
										</span>
									</v-tooltip>
								</template>
							</v-col>
						</v-row>
					</vue-perfect-scrollbar>
				</template>
			</v-col>
		</v-row>
		<v-row>
			<v-col class="d-flex flex-row align-center px-0">
				<entity-secure-button
					:label="$t('app.label.APPLY')"
					color="primary"
					content-class="mr-2"
					:permission-type="permissionType"
					action="create"
					:disabled="updating || disabledApply"
					:disabled-message="computedMessage"
					@click="apply"
				>
					<template v-slot:progress>
						<v-progress-circular
							v-if="updating"
							indeterminate
							color="primary"
							class="mr-2"
							size="25"
							width="2"
						/>
					</template>
				</entity-secure-button>
				<secondary-button @click="$emit('closePOLinkBulkAddingDialog')">
					{{ $t('app.label.CLOSE') }}
				</secondary-button>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import cloneDeep from 'lodash-es/cloneDeep';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import { mapGetters } from 'vuex';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'ProductOfferingLinkBulkAdding',
	components: {
		SecondaryButton,
		EntityRouterLink,
		EntitySecureButton,
		EntityForm,
		VuePerfectScrollbar,
		PromiseRendererWithCache,
	},
	props: {
		parentEntityId: {
			type: String,
		},
		parentEntityChangeRequestId: {
			type: String,
		},
		entityFormConfigName: {
			type: String,
		},
		entityRepositoryName: {
			type: String,
		},
		permissionType: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		entityType: {
			type: String,
			default: 'ProductOffering',
		},
	},
	data() {
		return {
			linksPatch: {},
			updating: false,
			linksPatchResult: [],
			scrollSettings: {
				suppressScrollX: true,
			},
			disabledApply: true,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		computedMessage() {
			let item = '';
			if (
				this.entityType === 'ProductOffering' ||
				this.entityType === 'ProductOfferingTransitionOverride'
			)
				item = 'Product Offering';
			if (this.entityType === 'SoftBundledOffering') item = 'Bundle';
			return this.$t('app.error.NO_ITEM_SELECTED', {
				item: `${item}`,
			});
		},
		computedItemID() {
			if (this.entityType === 'ProductOffering') return 'productOfferingId';
			if (this.entityType === 'SoftBundledOffering') return 'softBundledOfferingId';
			if (this.entityType === 'ProductOfferingTransitionOverride') return 'targetProductOfferingId';
			console.error('Unsupported item type');
			return null;
		},
		computedRepoName() {
			if (this.entityType === 'ProductOffering') return 'repoProductOffering';
			if (this.entityType === 'SoftBundledOffering') return 'repoSoftBundledOffering';
			if (this.entityType === 'ProductOfferingTransitionOverride') return 'repoProductOffering';
			console.error('Unsupported item type');
			return null;
		},
	},
	methods: {
		apply() {
			this.updating = true;
			this.linksPatchResult = cloneDeep([]);
			let promisesCount = this.linksPatch[this.computedItemID].length;
			let payload = cloneDeep(this.linksPatch);

			if (payload.hasOwnProperty('softBundledOfferingId')) delete payload.softBundledOfferingId;
			if (payload.hasOwnProperty('productOfferingId')) delete payload.productOfferingId;

			for (let entityId of this.linksPatch[this.computedItemID]) {
				RepositoryFactory.get(this.entityRepositoryName)
					.createWithOpts({
						payload: {
							...payload,
							[this.computedItemID]: entityId,
						},
						parentId: this.parentEntityId,
					})
					.then((response) => {
						this.linksPatchResult.push(response);

						if (response.status === 201) {
							this.$emit('updateReferences');
						}
					})
					.catch((error) => {
						this.linksPatchResult.push({
							data: entityId,
							...error,
						});
					})
					.finally((_) => {
						promisesCount--;

						if (promisesCount === 0) {
							this.updating = false;
						}
					});
			}
		},
		updateLinksPatch(event) {
			this.linksPatch = event.entity;
			this.disabledApply = !this.linksPatch?.[this.computedItemID]?.length;
			this.$emit('update', this.linksPatch);
		},
	},
};
</script>

<style scoped></style>
