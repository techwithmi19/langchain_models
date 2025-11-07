<template>
	<v-container fluid>
		<v-row v-for="item of duplicateEntities" :key="`${item.id}__${item.changeRequestId}`">
			<v-col cols="11">
				<div class="d-flex flex-row align-center">
					<entity-router-link :entity="item" />
					<versioning-change-request-chips
						:change-request-id="item.changeRequestId"
						:display-change-request="true"
						:display-branch="false"
						:entity="item"
					/>
					<versioning-locked-by-change-request-chips :entity="item" />
				</div>
			</v-col>
			<v-col cols="1" class="d-flex flex-row align-center">
				<entity-secure-button
					:icon="globalIcons.actions.delete"
					:permission-type="item.type"
					:disabled="computedRemainingDuplicates === 0 || loading || item.version === -1"
					:disabled-message="$t('app.notification.DUPLICATE_ALREADY_DELETED')"
					@click="handleDelete(item)"
				/>
			</v-col>
		</v-row>
		<div class="overline pt-5">
			{{ $t('app.label.COMPARE') }}
		</div>
		<v-divider class="pb-3 mr-2" />
		<v-row v-if="duplicate && !loading" class="pt-3">
			<v-col>
				<entity-reference-field-autocomplete
					v-model="duplicateEntityCr1"
					:label="$t('app.label.SOURCE')"
					:items="duplicateEntitiesCrs"
					item-text="name"
					item-value="id"
					filled
					rounded
					hide-refresh
					hide-details
					@input="duplicateEntityCrChangeHandler(duplicateEntityCr1, duplicateEntityCr2)"
				/>
			</v-col>
			<v-col>
				<entity-reference-field-autocomplete
					v-model="duplicateEntityCr2"
					:label="$t('app.label.TARGET')"
					:items="duplicateEntitiesCrs"
					item-text="name"
					item-value="id"
					filled
					rounded
					hide-refresh
					hide-details
					:clearable="false"
					@input="duplicateEntityCrChangeHandler(duplicateEntityCr1, duplicateEntityCr2)"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<vue-perfect-scrollbar class="py-3" style="max-height: 350px">
					<div id="visualDiff" ref="visualDiff" class="diff-style"></div>
				</vue-perfect-scrollbar>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { diff, formatters } from 'jsondiffpatch';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { mapGetters } from 'vuex';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { EventBus } from '@/plugins/event-bus';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import VersioningLockedByChangeRequestChips from '@/components/commons/VersioningLockedByChangeRequestChips';

export default {
	name: 'BranchDuplicatesTechnicalDiffComponent',
	components: {
		VersioningLockedByChangeRequestChips,
		EntitySecureButton,
		VersioningChangeRequestChips,
		EntityRouterLink,
		EntityReferenceFieldAutocomplete,
		VuePerfectScrollbar,
	},
	props: {
		duplicate: {
			type: Object,
		},
	},
	data() {
		return {
			duplicateEntities: [],
			duplicateEntitiesCrs: [],
			duplicateEntityCr1: null,
			duplicateEntityCr2: null,
			diffForVisual: null,
			loading: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		computedRemainingDuplicates() {
			return this.duplicateEntities?.filter((el) => el.version !== -1)?.length - 1;
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			let type = this.duplicate.entityType;

			if (type) {
				let repo = TypeMetaFactory.getRepoName(type);

				if (repo) {
					RepositoryFactory.get(repo)
						.getWithOpts({
							id: this.duplicate.entityId,
							master: false,
						})
						.then((response) => {
							this.duplicateEntities = response.data.filter((el) => {
								if (this.duplicate['changeRequestIds'].includes(el.changeRequestId)) {
									this.duplicateEntitiesCrs.push(this.getChangeRequestById(el.changeRequestId));
									return true;
								}
								return false;
							});

							this.duplicateEntityCr1 = this.duplicateEntities?.[0]?.changeRequestId;
							this.duplicateEntityCr2 = this.duplicateEntities?.[1]?.changeRequestId;
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally(() => {
							this.loading = false;
							this.duplicateEntityCrChangeHandler(this.duplicateEntityCr1, this.duplicateEntityCr2);
						});
				}
			}
		},
		makeDiff(source, target) {
			this.diffForVisual = diff(source, target);
			this.$nextTick((_) => {
				this.$refs.visualDiff.innerHTML = formatters.html.format(this.diffForVisual, source);
			});
		},
		duplicateEntityCrChangeHandler(cr1, cr2) {
			this.makeDiff(
				this.duplicateEntities.find((el) => el.changeRequestId === cr1),
				this.duplicateEntities.find((el) => el.changeRequestId === cr2)
			);
		},
		handleDelete(item) {
			this.loading = true;
			RepositoryFactory.get('repoRebase')
				.deleteDuplicate({
					id: item.id,
					changeRequestId: item.changeRequestId,
				})
				.then((response) => {
					this.fetch();
					this.$emit('duplicateRemoved', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
	},
};
</script>

<style scoped></style>
