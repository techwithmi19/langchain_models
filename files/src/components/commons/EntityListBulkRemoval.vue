<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<div class="pb-3 body-1 black--text">
					{{ $t('app.notification.BULK_PERMANENT_DELETION') }}
				</div>
				<template v-for="[idx, entity] of entities.entries()">
					<div :key="entity.id" class="py-2 d-flex flex-row align-start">
						<div class="pr-2 body-1">{{ `[${idx}]` }}</div>
						<div>
							<div class="body-1 black--text">
								{{ entity.name ? entity.name : entity.id }}
							</div>
							<div>{{ $t(`app.dynamic.types.full.${entity.type}`) }}</div>
						</div>
					</div>
					<!--					<v-divider :key="entity.id" />-->
				</template>
			</v-col>
			<v-col>
				<template v-if="loading">
					{{ $t('app.label.LOADING') }}
				</template>
				<template v-else-if="bulkRemoveResult">
					<v-row>
						<v-col>
							{{ $t('app.label.ENTITY') }}
						</v-col>
						<v-col>
							{{ $t('app.label.STATUS') }}
						</v-col>
					</v-row>
					<vue-perfect-scrollbar :settings="scrollSettings" :style="`max-height: 95%`">
						<v-row v-for="result of bulkRemoveResult" :key="result.data.id" class="mt-2">
							<v-col>
								{{
									`[${result.index}] ${
										result.originalEntity.name
											? result.originalEntity.name
											: result.originalEntity.id
									}`
								}}
							</v-col>
							<v-col>
								<v-chip v-if="result.status === 200" color="green" dark small>
									{{ $t('app.label.DELETED') }}
								</v-chip>
								<template v-else>
									<v-tooltip bottom>
										<template v-slot:activator="{ on }">
											<v-chip color="red" dark small v-on="on">{{ `NOK: ${result.code}` }}</v-chip>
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
			<v-col class="pa-2 ma-0 d-flex flex-row">
				<entity-secure-button
					:label="$t('app.label.APPLY')"
					color="primary"
					:permission-type="permissionType"
					action="update"
					:disabled="entities.length < 1"
					:disabled-message="$t('app.notification.NO_ENTITIES_SELECTED_FOR_BULK_MODE')"
					content-class="mr-2"
					@click="apply"
				/>
				<secondary-button @click="$emit('closeBulkRemovalMode')">
					{{ $t('app.label.CLOSE') }}
				</secondary-button>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'EntityListBulkRemoval',
	components: { SecondaryButton, EntitySecureButton, VuePerfectScrollbar },
	props: {
		entities: {
			type: Array,
		},
		entityRepositoryName: {
			type: String,
		},
		permissionType: {
			type: String,
		},
		parentEntityId: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		parentEntityChangeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			loading: false,
			bulkRemoveResult: [],
			scrollSettings: {
				suppressScrollX: true,
			},
		};
	},
	methods: {
		apply() {
			this.loading = true;
			this.bulkRemoveResult = [];

			for (let [idx, entity] of this.entities.entries()) {
				RepositoryFactory.get(this.entityRepositoryName)
					.deleteWithOpts({
						id: entity.id,
						parentId: this.parentEntityId,
					})
					.then((response) => {
						this.bulkRemoveResult.push({
							...response,
							index: idx,
							originalEntity: entity,
						});
						this.$emit('updateBulkRemovalMode');
					})
					.catch((error) => {
						this.bulkRemoveResult.push({
							data: entity,
							index: idx,
							originalEntity: entity,
							...error,
						});
					})
					.finally((_) => {
						this.loading = false;
					});
			}
		},
	},
};
</script>

<style scoped></style>
