<template>
	<v-container v-if="!loadingPatterns" fluid class="px-0 py-0">
		<div
			v-if="patterns.length && patterns.length > 0"
			class="d-flex flex-row pb-1 justify-start align-center"
		>
			<v-chip-group v-if="patterns.length" v-model="selection" active-class="primary--text" column>
				<v-chip
					v-for="item in patterns"
					:key="item.id"
					class="mr-2 mb-2"
					label
					small
					mandatory
					:outlined="computedSelectedItem.id === item.id"
					:close-icon="globalIcons.actions.delete"
					close
					@click:close="deletePattern(item)"
				>
					{{ item.name }}
				</v-chip>
			</v-chip-group>

			<entity-creation-button
				permission-type="PromotionPattern"
				color="primary"
				:parent-entity="promotion"
				:parent-entity-change-request-id="promotion.changeRequestId"
				allow-add-sub-entity-to-active-parent
				@click="patternCreationWizard = true"
			>
				<template v-slot:entityCreationButton="{ allowed, buttonDisabled }">
					<v-tooltip bottom :disabled="buttonDisabled || !allowed || !computedMaxExceeded">
						<template v-slot:activator="{ on }">
							<div v-on="on">
								<v-chip-group column>
									<v-chip
										small
										:color="!allowed || buttonDisabled || computedMaxExceeded ? '' : 'primary'"
										class="mr-2 mb-2"
										label
										:disabled="!allowed || buttonDisabled || computedMaxExceeded"
										@click="patternCreationWizard = true"
									>
										{{ $t('app.label.ADD') }}
										<v-icon right>{{ globalIcons.actions.add }}</v-icon>
									</v-chip>
								</v-chip-group>
							</div>
						</template>
						<span v-if="computedMaxExceeded && allowed && !buttonDisabled">
							{{
								$t('app.error.ONE_ELEMENT_ALLOWED_ONLY', {
									type: 'Promotion Pattern',
								})
							}}
						</span>
					</v-tooltip>
				</template>
			</entity-creation-button>

			<div v-if="patterns.length" class="d-flex flex-row justify-center align-center">
				<v-btn class="mb-1" small icon @click="fetchPatterns()">
					<v-icon small>{{ globalIcons.refresh }}</v-icon>
				</v-btn>
			</div>
		</div>

		<div
			v-if="!patterns.length"
			class="d-flex flex-row justify-end pa-3 v-card v-sheet theme--light elevation-1"
		>
			<entity-creation-button
				permission-type="PromotionPattern"
				color="primary"
				:parent-entity="promotion"
				:parent-entity-change-request-id="promotion.changeRequestId"
				label="New Promotion Pattern"
				allow-add-sub-entity-to-active-parent
				@create="patternCreationWizard = true"
			/>
		</div>

		<promotion-pattern-view-component
			v-if="computedSelectedItem"
			:id="computedSelectedItem.id"
			:promotion="promotion"
			:change-request-id="computedSelectedItem.changeRequestId"
			@entitySaved="fetchPatterns"
		/>

		<div
			v-if="!patterns.length || !computedSelectedItem"
			class="d-flex flex-row mt-12 justify-center align-center"
		>
			<span
				class="text-h3 niagara--text pt-12 text-clickable"
				@click="patternCreationWizard = true"
			>
				{{
					$t('app.notification.NO_ITEMS', {
						type: $t('app.dynamic.types.short.PromotionPattern'),
					})
				}}
			</span>
		</div>

		<entity-dialog
			v-model="patternCreationWizard"
			:width="900"
			:title="$t('app.entity.PROMO_NEW_PATTERN')"
			content-class="px-0"
			@close="patternCreationWizard = false"
		>
			<promotion-pattern-wizard-component
				v-if="patternCreationWizard"
				:promotion="promotion"
				@entityCreated="entityCreated"
			/>
		</entity-dialog>

		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			entity-short-name="Promotion Pattern"
			entity-repository-name="repoPromotionPattern"
			:parent-entity-id="promotion.id"
			:card-wrapper="false"
			:show-title="false"
			@disapprove-deletion="discardRemovalOfEntity"
			@entityDeleted="entityDeleted"
		/>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import PromotionPatternViewComponent from '@/components/promotion/promotion-pattern/PromotionPatternViewComponent';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDialog from '@/components/commons/EntityDialog';
import PromotionPatternWizardComponent from '@/components/promotion/PromotionPatternWizardComponent';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDelete from '@/components/commons/EntityDelete';
import icons from '@/utils/mixins/icons/icons-configuration';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';

export default {
	name: 'PromotionPatternsListComponent',
	components: {
		EntityDelete,
		EntityCreationButton,
		PromotionPatternWizardComponent,
		EntityDialog,
		PromotionPatternViewComponent,
		EntityViewLoader,
	},
	mixins: [globalFetchMixin, EntitySelectionFetchMode, icons],
	props: {
		promotion: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		selection: 0,
		patterns: [],
		subscription: null,
		tempDeleteEntity: null,
		loadingPatterns: false,
		entityDeleteDialog: false,
		patternCreationWizard: false,
	}),
	computed: {
		computedSelectedItem() {
			return this.patterns[this.selection];
		},
		computedMaxExceeded() {
			return false; //multiple promo patterns allowed
			//return this.patterns.length > 0;
		},
	},
	watch: {
		promotion: {
			handler() {
				this.fetchPatterns();
			},
			required: true,
			immediate: true,
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetchPatterns();
			}
		});
	},
	deactivated() {
		this.entityDeleteDialog = false;
		this.patternCreationWizard = false;
		this.tempDeleteEntity = null;
	},
	beforeDestroy() {
		this.subscription();
	},
	mounted() {
		this.fetchPatterns();
	},
	methods: {
		entityCreated(pattern) {
			this.fetchPatterns(pattern);
			this.patternCreationWizard = false;
		},
		discardRemovalOfEntity() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
		entityDeleted() {
			this.fetchPatterns();
			this.discardRemovalOfEntity();
		},
		fetchPatterns(pattern) {
			this.loadingPatterns = true;
			let patternsFetchConfig = this.calculateListFetchMode(
				this.promotion.id,
				this.promotion.changeRequestId,
				true
			);
			this.globalFetchWithParams({
				repositoryName: 'repoPromotionPattern',
				fetchMode: patternsFetchConfig.selectionFetchMode,
				fetchId: patternsFetchConfig.selectionFetchModeId,
				parentId: this.promotion.id,
				shortDynamic: true,
			})
				.then((response) => {
					this.patterns = response.data;
					if (pattern) {
						this.selection = this.patterns.findIndex((el) => el.id === pattern.id);
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingPatterns = false;
				});
		},
		deletePattern(entity) {
			let { message, isManageable } = ManageableEntityChecker.checkEntityManageable(
				entity,
				'delete',
				{
					temporalEntityAllowDeleteOnlyFirstVersion: true,
				}
			);
			if (!isManageable) {
				EventBus.$emit('global-error', message);
				return;
			}
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
		},
	},
};
</script>
<style scoped>
>>> .no-pm-custom .v-slide_group__content {
	padding: 0px !important;
	margin: 0px !important;
}
</style>
