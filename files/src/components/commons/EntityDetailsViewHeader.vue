<template>
	<div class="d-flex flex-row align-center justify-space-between flex-grow-1">
		<div class="d-flex flex-row align-center justify-start">
			<v-menu v-if="internalEnableHistory" offset-y nudge-bottom="10">
				<template v-slot:activator="{ on }">
					<secondary-button class="px-1 mr-3" v-on="on">
						<v-icon size="20" class="mr-4">{{ globalIcons.label.menu }}</v-icon>
						<span>
							{{ `V.${entity.version}` }}
						</span>
					</secondary-button>
				</template>

				<v-card class="elevation-15 py-3 px-3">
					<entity-history
						:entity="entity"
						:history-repository-name="historyRepositoryName"
						@showDetailedHistory="detailedHistoryDialog = true"
					/>
				</v-card>
			</v-menu>

			<slot name="header">
				<div class="d-inline-flex">
					<entity-truncated-field
						class="headline"
						:field-text="computedEntityName"
						:max-length-override="textMaxLength * 2"
					/>
					<status-chips-component
						v-if="enableStatus && entity?.status"
						class="ml-3"
						:dictionary-type="entity?.status?.dictionary"
						:status-id="entity?.status?.value"
					/>
				</div>
			</slot>

			<v-btn
				v-if="enableTags"
				icon
				color="primary"
				:disabled="isTagManagementLocked"
				class="ml-2"
				@click="tagsDialog = true"
			>
				<v-icon>
					{{ globalIcons.label.tag }}
				</v-icon>
			</v-btn>
			<slot name="iconAppend"> </slot>

			<template v-if="showRefreshButton">
				<template v-if="!loading">
					<v-tooltip bottom>
						<template v-slot:activator="{ on }">
							<v-btn icon class="mx-2" v-on="on" @click="$emit('refreshEntity', entity)">
								<v-icon>{{ globalIcons.actions.refresh }}</v-icon>
							</v-btn>
						</template>
						<span>{{ $t('app.label.REFRESH') }}</span>
					</v-tooltip>
				</template>
				<template v-else>
					<v-progress-circular color="primary" indeterminate />
				</template>
			</template>
		</div>

		<div v-if="!hideVersions && entity" class="d-flex flex-row align-center">
			<slot name="status" :entity="entity">
				<versioning-locked-by-change-request-chips
					v-if="entity.changeRequestId"
					:entity="entity"
					:change-request-id="entity.changeRequestId"
				/>
				<versioning-change-request-chips
					v-if="entity.changeRequestId"
					:change-request-id="entity.changeRequestId"
					:display-change-request="true"
					:display-baseline="true"
					:entity="entity"
				/>
			</slot>
		</div>
		<div :class="computedClassMenuButtons">
			<entity-secure-button
				v-if="showModifyButton && !isIotcc"
				color="primary"
				:permission-key="CR_CREATE"
				:icon-embedded="globalIcons.actions.print"
				:label="$t('app.dynamic.buttonNames.PrintPartnerConfiguration')"
				text
				@click="handlePrintDialog"
			>
			</entity-secure-button>

			<entity-secure-button
				v-if="showModifyButton"
				color="primary"
				:disabled="disableModify"
				:permission-key="CREATE_CR_MODIFY"
				:icon-embedded="globalIcons.actions.edit"
				:label="$t('app.dynamic.buttonNames.ModifyPartner')"
				text
				@click="handleModify"
			>
			</entity-secure-button>
		</div>
		<entity-dialog
			v-if="enableTags"
			v-model="tagsDialog"
			:width="600"
			:title="$t('app.entity.TAGS')"
			content-class="pt-3"
			@close="tagsDialog = false"
		>
			<entity-tags-management
				v-if="tagsDialog"
				:pop-up-mode="true"
				:entity="entity"
				@entityTagsUpdated="$emit('entityTagsUpdated')"
			/>
		</entity-dialog>

		<entity-print
			:showPrintDialog="showPrintDialog"
			:partnerId="entity?.id"
			:partnerName="entity?.partnerAlias"
			@close="showPrintDialog = false"
		/>
		<entity-dialog
			v-model="detailedHistoryDialog"
			:title="$t('app.label.DETAILED_HISTORY')"
			@close="detailedHistoryDialog = false"
		>
			<entity-history-details
				v-if="detailedHistoryDialog"
				:entity="entity"
				:history-repository-name="historyRepositoryName"
			/>
		</entity-dialog>
	</div>
</template>

<script>
import VersioningChangeRequestChips from './VersioningChangeRequestChips';
import VersioningLockedByChangeRequestChips from './VersioningLockedByChangeRequestChips';
import EntityTagsManagement from './EntityTagsManagement';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityPrint from '@/components/commons/EntityPrint';
import { mapGetters, mapState } from 'vuex';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import EntityHistory from '@/components/commons/utils/entity-history/EntityHistory';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import get from 'lodash-es/get';
import EntityHistoryDetails from '@/components/commons/utils/entity-history/EntityHistoryDetails';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import StatusChipsComponent from '@/components/commons/StatusChipsComponent';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';

export default {
	name: 'EntityDetailsViewHeader',
	components: {
		EntitySecureButton,
		EntityHistoryDetails,
		EntityTruncatedField,
		EntityHistory,
		SecondaryButton,
		EntityDialog,
		EntityTagsManagement,
		EntityPrint,
		VersioningLockedByChangeRequestChips,
		StatusChipsComponent,
		VersioningChangeRequestChips,
	},
	props: {
		entity: {
			type: Object,
			required: true,
		},
		enableTags: {
			type: Boolean,
			default: false,
		},
		enableHistory: {
			type: Boolean,
			default: null,
		},
		historyRepositoryName: {
			type: String,
		},
		enableStatus: {
			type: Boolean,
			default: false,
		},
		showRefreshButton: {
			type: Boolean,
		},
		showModifyButton: {
			type: Boolean,
		},
		hideVersions: {
			type: Boolean,
			default: false,
		},
		loading: {
			type: Boolean,
			default: false,
		},
		isIotcc: {
			type: Boolean,
			default: false,
		},
		isDecommission: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			internalEnableHistory: false,
			tagsDialog: false,
			detailedHistoryDialog: false,
			CR_CREATE: PERMISSION_KEYS_ENUM.CR_CREATE,
			CREATE_CR_MODIFY: PERMISSION_KEYS_ENUM.CREATE_CR_MODIFY,
			showPrintDialog: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapState('applicationState', {
			textMaxLength: 'textMaxLength',
		}),
		...mapGetters('config', ['getSystemInfo', 'getIsprod']),
		...mapGetters('applicationState', ['getUser']),
		isTagManagementLocked() {
			let manageable = ManageableEntityChecker.checkEntityManageable(this.entity, 'update');

			return !manageable.isManageable;
		},
		disableModify() {
			let isTaxEnable = false;
			if (this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION)) {
				isTaxEnable = this.getSystemInfo?.toggleInfo?.toggleConfig.find(
					(el) => el.key === 'wizard.tax.exemption.team.create.cr.enabled'
				)?.value;
			}

			if (this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_USER)) {
				isTaxEnable = this.getSystemInfo?.toggleInfo?.toggleConfig.find(
					(el) => el.key === 'wizard.tax.user.create.cr.enabled'
				)?.value;
			}
			const isTaxExemption =
				this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION) ||
				this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_USER);
			return isTaxExemption
				? !isTaxEnable
				: (this.isIotcc && this.getSystemInfo.partnerCiscoMpgCreateDisabled === 'true') ||
						this.isDecommission;
		},
		computedClassMenuButtons() {
			const defaultClasses = 'd-flex flex-row align-center';
			return this.getIsprod ? defaultClasses + ' mt-5' : defaultClasses;
		},
		computedEntityName() {
			return this.entity?.name;
		},
	},
	mounted() {
		if (this.enableHistory !== null && this.enableHistory !== undefined) {
			this.internalEnableHistory = this.enableHistory;
		} else {
			this.internalEnableHistory =
				this.entity.version !== null && this.entity.version !== undefined;
		}
	},
	deactivated() {
		this.detailedHistoryDialog = false;
	},
	methods: {
		handleModify() {
			const route = EntityRouteResolver._resolveTypeRoute(
				'change-request-modify',
				{ id: this.entity.id },
				null
			);
			EntityRouteResolver.navigateToWizard(route, this.entity);
		},
		handlePrintDialog() {
			this.showPrintDialog = true;
		},
	},
};
</script>

<style scoped></style>
