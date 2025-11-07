<template>
	<div>
		<div class="d-flex flex-row align-center justify-space-between pb-1">
			<div>
				<entity-router-link :entity="getSelectedChangeRequest.branch" />
			</div>
			<div>
				<v-btn icon @click="fetch">
					<v-icon size="20">{{ globalIcons.actions.refresh }}</v-icon>
				</v-btn>
			</div>
		</div>
		<div class="d-flex flex-row align-center justify-space-between mb-2">
			<div>{{ $t('app.label.CONFLICTS') }}</div>
			<div>
				<v-chip small dark label :color="resolveColorByStatus(hasConflicts)">
					{{ $t(`app.label.${hasConflicts}`) }}
				</v-chip>
			</div>
		</div>
		<div class="d-flex flex-row align-center justify-space-between mb-2">
			<div>{{ $t('app.label.DUPLICATES') }}</div>
			<v-chip small dark label :color="resolveColorByStatus(hasDuplicates)">
				{{ $t(`app.label.${hasDuplicates}`) }}
			</v-chip>
		</div>
		<div class="d-flex flex-row align-center justify-space-between mb-2">
			<div class="d-flex flex-row align-center">
				<div class="mr-1">
					{{ $t('app.label.VALID') }}
				</div>
				<tooltip-button-wrapper :message="$t('app.label.RUN_CATALOG_VALIDATION')">
					<v-btn icon @click="runCatalogValidation">
						<v-icon size="18">{{ globalIcons.actions.validate }}</v-icon>
					</v-btn>
				</tooltip-button-wrapper>
			</div>
			<v-chip small dark label :color="resolveColorByStatus(branchValidationStatus)">
				{{ $t(`app.label.${branchValidationStatus}`) }}
			</v-chip>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';

export default {
	name: 'VersioningBranchStatusSummary',
	components: { TooltipButtonWrapper, EntityRouterLink },
	data() {
		return {
			loading: false,
			hasDuplicates: null,
			hasConflicts: null,
			branchValidationStatus: null,
			branchValidationStatusMessage: null,
			refreshIntegrityTrigger: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	mounted() {
		this.fetch();

		EventBus.$on('selectChangeRequest', (event) => {
			if (event) {
				this.fetch();
			}
		});
	},
	methods: {
		fetch() {
			let branchId = this.getSelectedChangeRequest.branchId;

			this.loading = true;
			let duplicatesPromise = RepositoryFactory.get('repoRebase').checkDuplicates({
				branchId: branchId,
			});
			let checkConflictsPromise = RepositoryFactory.get('repoRebase').checkConflicts({
				branchId: branchId,
			});
			let catalogValidationStatusPromise = RepositoryFactory.get(
				'repoCatalogValidation'
			).catalogValidationStatus({ branchId: branchId });

			Promise.allSettled([duplicatesPromise, checkConflictsPromise, catalogValidationStatusPromise])
				.then((results) => {
					let duplicatesResult = results[0];
					let checkConflictsResult = results[1];
					let catalogValidationStatusResult = results[2];

					if (
						duplicatesResult.status === 'fulfilled' &&
						duplicatesResult.value &&
						duplicatesResult.value.data &&
						duplicatesResult.value.data.hasDuplicates !== null &&
						duplicatesResult.value.data.hasDuplicates !== undefined
					) {
						this.hasDuplicates = duplicatesResult.value.data.hasDuplicates ? 'YES' : 'NO';
					} else {
						this.hasDuplicates = 'ERROR';
					}

					if (
						checkConflictsResult.status === 'fulfilled' &&
						checkConflictsResult.value &&
						checkConflictsResult.value.data &&
						checkConflictsResult.value.data.hasConflicts !== null &&
						checkConflictsResult.value.data.hasConflicts !== undefined
					) {
						this.hasConflicts = checkConflictsResult.value.data.hasConflicts ? 'YES' : 'NO';
					} else {
						this.hasConflicts = 'ERROR';
					}

					if (
						catalogValidationStatusResult.status === 'fulfilled' &&
						catalogValidationStatusResult.value &&
						catalogValidationStatusResult.value.data
					) {
						this.branchValidationStatus =
							catalogValidationStatusResult.value.data.status ??
							this.$t('app.label.STATUS_NOT_VALIDATED');
						this.branchValidationStatus =
							this.branchValidationStatus === 'ERROR' ? 'INVALID' : 'ERROR'; // align with BranchValidationStatusComponent
						this.branchValidationStatusMessage = catalogValidationStatusResult.value.data.message;
					} else {
						this.branchValidationStatus = 'ERROR';
					}

					results.forEach((el) => {
						if (el.status === 'rejected') EventBus.$emit('global-error', el.reason);
					});
				})
				.finally(() => {
					this.loading = false;
					this.refreshIntegrityTrigger = !this.refreshIntegrityTrigger;
				});
		},
		resolveColorByStatus(status) {
			switch (status) {
				case 'NO':
					return 'green darken-1';
				case 'OK':
					return 'green darken-1';
				case 'YES':
					return 'orange darken-1';
				case 'WARNING':
					return 'orange darken-1';
				case 'ERROR':
					return 'red';
				case 'INVALID':
					return 'red';
				default:
					return 'blue-grey';
			}
		},
		runCatalogValidation() {
			this.isRunCatalogValidation = true;
			RepositoryFactory.get('repoCatalogValidation')
				.runCatalogValidation({ branchId: this.getSelectedChangeRequest.branchId })
				.then((_) => {
					EventBus.$emit('global-info', this.$t('app.notification.BRANCH_VALIDATION_IS_RUN'));
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.isRunCatalogValidation = false;
				});
		},
	},
};
</script>

<style scoped></style>
