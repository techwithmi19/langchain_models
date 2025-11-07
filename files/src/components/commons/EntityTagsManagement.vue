<template>
	<v-container v-if="computedType" fluid class="pt-0 px-0">
		<v-row v-if="!popUpMode" dense>
			<v-col>
				<v-autocomplete
					v-model="selectedTags"
					:items="tags"
					item-value="name"
					item-text="name"
					multiple
					chips
					small-chips
					deletable-chips
					dense
					:label="$t('app.tags.SELECT_ADDITIONAL_TAGS')"
					hide-details
					:return-object="false"
					filled
					rounded
				>
					<template v-slot:item="{ item }">
						<v-list-item-content>
							<v-list-item-title class="d-flex flex-row align-center">
								{{ item.name }}
							</v-list-item-title>
							<v-list-item-subtitle
								v-if="item.tagGroupReference"
								class="d-flex flex-row align-center"
							>
								{{ item.tagGroupReference }}
							</v-list-item-subtitle>
						</v-list-item-content>
					</template>
				</v-autocomplete>
			</v-col>
		</v-row>
		<v-row v-if="!popUpMode" dense>
			<v-col class="d-flex flex-row justify-end">
				<entity-secure-button
					icon="mdi-check"
					color="green"
					small
					:disabled="selectedTags.length === 0 || isTagManagementLocked"
					:disabled-message="tagDisabledMessage"
					:permission-type="computedType"
					action="create"
					@click="saveTags"
				>
				</entity-secure-button>
				<v-btn icon small :disabled="selectedTags.length === 0" @click="selectedTags = []">
					<v-icon color="red">{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</v-col>
		</v-row>
		<v-row v-if="entityTags && entityTags.length > 0 && !popUpMode" dense>
			<v-col>
				<div class="overline mb-2">{{ $t('app.tags.ASSIGNED_TAGS') }}</div>
				<div class="d-flex flex-wrap">
					<entity-secure-button
						v-for="tag in entityTags"
						:key="tag"
						:permission-type="computedType"
						action="delete"
					>
						<template v-slot:button="{ allowed, disabled }">
							<v-chip
								small
								close
								:color="
									getGroupByTag(tag)
										? getGroupByTag(tag)['tagGroupType'] === 'Exclude'
											? 'error'
											: 'primary'
										: 'primary'
								"
								class="mr-1 mb-1"
								:disabled="!allowed || disabled || isTagManagementLocked"
								@click:close="removeTag(tag)"
							>
								{{ tag }}
							</v-chip>
						</template>
					</entity-secure-button>
				</div>
			</v-col>
		</v-row>
		<v-row v-else-if="popUpMode" dense>
			<v-col>
				<v-container fluid class="">
					<v-row v-for="tagGroup in tagGroups" :key="tagGroup.name">
						<v-col cols="3" class="pl-0">{{ tagGroup.name }}</v-col>
						<v-col class="mr-2 pr-0">
							<v-row align="center">
								<v-col
									v-for="tag in getTagsByGroup(tagGroup.name)"
									:key="tag.name"
									class="ma-0"
									cols="auto"
								>
									<entity-secure-button :permission-type="computedType" action="manage">
										<template v-slot:button="{ allowed, disabled }">
											<v-chip
												small
												:close="checkTagIsApplied(tag.name)"
												:color="
													checkTagIsApplied(tag.name)
														? getTagGroupByTag(tag['tagGroupReference'])['tagGroupType'] ===
														  'Exclude'
															? 'error'
															: 'primary'
														: ''
												"
												class="mr-2 mb-2"
												:disabled="!allowed || disabled"
												@click:close="removeTag(tag.name)"
												@click="applyTag(tag.name)"
											>
												{{ tag.name }}
											</v-chip>
										</template>
									</entity-secure-button>
								</v-col>
							</v-row>
						</v-col>
					</v-row>
					<v-row v-if="getUngroupedTags().length">
						<v-col cols="3" class="pl-0">{{ $t('app.tags.UNGROUPED') }}</v-col>
						<v-col class="mr-2 pr-0">
							<v-row align="center">
								<v-col v-for="tag in getUngroupedTags()" :key="tag.name" class="ma-0" cols="auto">
									<entity-secure-button :permission-type="computedType" action="manage">
										<template v-slot:button="{ allowed, disabled }">
											<v-chip
												small
												:close="checkTagIsApplied(tag.name)"
												:color="checkTagIsApplied(tag.name) ? 'primary' : ''"
												class="mr-2 mb-2"
												:disabled="!allowed || disabled"
												@click:close="removeTag(tag.name)"
												@click="applyTag(tag.name)"
											>
												{{ tag.name }}
											</v-chip>
										</template>
									</entity-secure-button>
								</v-col>
							</v-row>
						</v-col>
					</v-row>
				</v-container>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import get from 'lodash-es/get';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';

export default {
	name: 'EntityTagsManagement',
	components: { EntitySecureButton },
	props: {
		popUpMode: {
			type: Boolean,
		},
		entity: {
			type: [Object],
		},
	},
	data() {
		return {
			selectedTags: [],
			entityTags: [],
		};
	},
	computed: {
		...mapState('catalog', {}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		tags() {
			return this.getStoreReferenceValues('tags');
		},
		tagGroups() {
			return this.getStoreReferenceValues('tagGroups');
		},
		computedRepositoryName() {
			return this.computedType ? TypeMetaFactory.getRepoName(this.computedType) : null;
		},
		computedType() {
			return get(this.entity, 'type');
		},
		tagManagement() {
			return ManageableEntityChecker.checkEntityManageable(this.entity, 'update');
		},
		isTagManagementLocked() {
			/*let lockedBy = get(this.entity, 'lockedByChangeRequestId');
			return (
				!!lockedBy &&
				!this.getSelectedChangeRequestId &&
				(lockedBy !== get(this.entity, 'changeRequestId') ||
					lockedBy !== this.getSelectedChangeRequestId)
			);*/
			return !this.tagManagement.isManageable;
		},
		tagDisabledMessage() {
			return this.isTagManagementLocked
				? this.tagManagement.message
				: this.$t('app.tags.NO_TAGS_SELECTED');
		},
	},
	watch: {
		entity: {
			handler() {
				this.getEntityTags();
			},
		},
	},
	mounted() {
		this.getEntityTags();
	},
	methods: {
		getEntityTags() {
			RepositoryFactory.get(this.computedRepositoryName)
				.getWithOpts({
					id: this.entity.id,
					changeRequestId: this.entity.changeRequestId,
				})
				.then((response) => {
					this.entityTags = response.data[0]?.tags ? [...response.data[0]?.tags] : null;
				});
		},
		saveTags() {
			let resultingTags = [];
			if (this.selectedTags.length > 0) resultingTags.push(...this.selectedTags);
			if (this.entityTags) resultingTags.push(...this.entityTags);

			let payload = {
				// id: this.entity.id,
				tags: [...new Set(resultingTags)],
				// type: this.entity.type,
			};
			RepositoryFactory.get(this.computedRepositoryName)
				.updateWithOpts({
					id: this.entity.id,
					payload: payload,
				})
				.then((response) => {
					this.$emit('entityTagsUpdated');
					this.entityTags = response.data.tags ? [...response.data.tags] : null;
					if (response.data.changeRequestId !== this.entity.changeRequestId) {
						EntityRouteResolver.navigateToEntity(response.data);
					}
				});
			this.selectedTags = [];
		},
		removeTag(tag) {
			let resultingTags = [];
			resultingTags.push(...this.entityTags);
			resultingTags.splice(resultingTags.indexOf(tag), 1);
			let payload = {
				// id: this.entity.id,
				tags: resultingTags,
				// type: this.entity.type,
			};
			RepositoryFactory.get(this.computedRepositoryName)
				.updateWithOpts({
					id: this.entity.id,
					payload: payload,
				})
				.then((response) => {
					this.$emit('entityTagsUpdated');
					this.entityTags = response.data.tags ? [...response.data.tags] : null;
					if (response.data.changeRequestId !== this.entity.changeRequestId) {
						EntityRouteResolver.navigateToEntity(response.data);
					}
				});
		},
		applyTag(tag) {
			let resultingTags = [];
			if (this.entityTags) resultingTags.push(...this.entityTags);
			resultingTags.push(tag);
			let payload = {
				// id: this.entity.id,
				tags: [...new Set(resultingTags)],
				// type: this.entity.type,
			};
			RepositoryFactory.get(this.computedRepositoryName)
				.updateWithOpts({
					id: this.entity.id,
					payload: payload,
				})
				.then((response) => {
					this.$emit('entityTagsUpdated');
					this.entityTags = response.data.tags ? [...response.data.tags] : null;
					if (response.data.changeRequestId !== this.entity.changeRequestId) {
						EntityRouteResolver.navigateToEntity(response.data);
					}
				});
		},
		getTagsByGroup(groupName) {
			return this.tags.filter((el) => {
				return el.tagGroupReference === groupName;
			});
		},
		getUngroupedTags() {
			return this.tags.filter((el) => {
				return !el.tagGroupReference;
			});
		},
		getTagGroupByTag(groupName) {
			return this.tagGroups.find((el) => {
				return el.name === groupName;
			});
		},
		getGroupByTag(tagName) {
			let temp = this.tags.find((el) => {
				return el.name === tagName;
			});
			if (temp) {
				return this.tagGroups.find((el) => {
					return el.name === temp['tagGroupReference'];
				});
			} else {
				return null;
			}
		},
		checkTagIsApplied(tagName) {
			return this.entityTags ? this.entityTags.includes(tagName) : false;
		},
	},
};
</script>

<style scoped></style>
