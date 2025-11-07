<template>
	<div v-if="loading">
		<v-progress-circular indeterminate color="primary" size="16" />
	</div>
	<div v-else :class="text ? 'd-flex align-start justify-space-between' : ''">
		<div
			class="d-flex"
			:class="`${text ? 'flex-column' : 'flex-row'} flex-wrap  ${contentClass ? contentClass : ''}`"
		>
			<template v-if="status.conflicts === true">
				<branch-validation-status-render-component
					:message="$t('app.label.HAS_CONFLICTS')"
					type="warning"
					:text="text"
				/>
			</template>
			<template v-else>
				<branch-validation-status-render-component
					:message="$t('app.label.NO_CONFLICTS')"
					type="success"
					:text="text"
				/>
			</template>

			<template v-if="status.duplicates === true">
				<branch-validation-status-render-component
					:message="$t('app.label.HAS_DUPLICATES')"
					type="warning"
					:text="text"
				/>
			</template>
			<template v-else>
				<branch-validation-status-render-component
					:message="$t('app.label.NO_DUPLICATES')"
					type="success"
					:text="text"
				/>
			</template>

			<v-tooltip bottom :disabled="!status.validationMessage">
				<template v-slot:activator="{ on }">
					<div v-on="on">
						<template v-if="status.validationStatus">
							<template v-if="status.validationStatus === 'OK'">
								<branch-validation-status-render-component
									:message="$t('app.label.VALID')"
									type="success"
									:text="text"
								/>
							</template>
							<template v-else-if="status.validationStatus === 'WARNING'">
								<branch-validation-status-render-component
									:message="$t('app.label.WARNING')"
									type="warning"
									:text="text"
								/>
							</template>
							<template v-else>
								<branch-validation-status-render-component
									:message="$t('app.label.INVALID')"
									type="error"
									:text="text"
								/>
							</template>
						</template>
						<template v-else>
							<branch-validation-status-render-component
								:message="$t('app.label.STATUS_NOT_VALIDATED')"
								:text="text"
							/>
						</template>
					</div>
				</template>
				<div
					v-if="status.validationMessage && status.validationMessage[0]"
					class="d-flex flex-column tooltip-span"
				>
					<div v-for="[idx, message] of status.validationMessage.entries()" :key="`val_${idx}`">
						<span class="mr-3">{{ message['messageCode'] }}</span>
						<span>{{ message['message'] }}</span>
					</div>
				</div>
				<div
					v-else-if="status.validationMessage && status.validationMessage.error"
					class="d-flex flex-column tooltip-span"
				>
					<span>{{ status.validationMessage.error }}</span>
				</div>
			</v-tooltip>

			<div v-if="showRebased">
				<branch-validation-status-render-component
					:message="
						computedRebased
							? $t('app.label.REBASED')
							: $t('app.label.NOT_REBASED', {
									latestMasterRevision: getLastMasterRevision.revision,
									branchBaselineMasterRevision: entity.masterRevision,
							  })
					"
					:type="computedRebased ? 'success' : 'warning'"
					:text="text"
				/>
			</div>

			<branch-validation-status-render-component
				v-if="getSubModule(enums.SUB_MODULES.billing)"
				:message="
					entity['isBillingSynchronized']
						? $t('app.label.BILLING_SYNC_OK')
						: $t('app.label.BILLING_SYNC_NA')
				"
				:text="text"
				:type="entity['isBillingSynchronized'] ? 'success' : 'warning'"
			/>
		</div>

		<div v-if="!hideRefresh && text" @click="fetch(true)">
			<v-btn icon small>
				<v-icon size="16">
					{{ globalIcons.actions.refresh }}
				</v-icon>
			</v-btn>
		</div>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import BranchValidationStatusRenderComponent from '@/components/versioning/branch/components/BranchValidationStatusRenderComponent';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'BranchValidationsStatusComponent',
	components: {
		BranchValidationStatusRenderComponent,
	},
	props: {
		entity: {
			type: Object,
		},
		text: {
			type: Boolean,
			default: false,
		},
		contentClass: {
			type: String,
		},
		showRebased: {
			type: Boolean,
		},
		hideRefresh: {
			type: Boolean,
		},
		ignoreCache: {
			type: Boolean,
		},
	},
	data() {
		return {
			status: {},
			loading: false,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		...mapGetters('versioning', {
			getLastMasterRevision: 'getLastMasterRevision',
			getValidationStatus: 'getValidationStatus',
			getValidationStatusById: 'getValidationStatusById',
		}),
		computedRebased() {
			return this.entity?.masterRevision === this.getLastMasterRevision?.revision;
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch(forceRefresh = false) {
			let storedStatus = this.getValidationStatusById(this.entity.id);
			if (storedStatus && !this.ignoreCache && !forceRefresh) {
				this.status = cloneDeep(storedStatus);
			} else {
				this.loading = true;
				Promise.all([
					RepositoryFactory.get('repoRebase').checkConflicts({ branchId: this.entity.id }),
					RepositoryFactory.get('repoRebase').checkDuplicates({ branchId: this.entity.id }),
					RepositoryFactory.get('repoCatalogValidation').catalogValidationStatus({
						branchId: this.entity.id,
					}),
				])
					.then(([conflictsResponse, duplicatesResponse, validationResponse]) => {
						this.status = {
							branchId: this.entity.id,
							conflicts: !!conflictsResponse.data?.hasConflicts,
							duplicates: !!duplicatesResponse.data?.hasDuplicates,
							validationStatus: validationResponse.data?.status,
							validationMessage: validationResponse.data?.message,
						};
						this.$store.dispatch('versioning/setValidationStatus', this.status).then(() => {});
					})
					.finally(() => {
						this.loading = false;
					});
			}
		},
	},
};
</script>

<style scoped>
>>> .v-chip {
	margin: 2px !important;
}

>>> .tooltip-span {
	max-width: 500px !important;
}
</style>
