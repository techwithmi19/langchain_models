<template>
	<entity-dialog
		v-model="entityDeleteDialog"
		:width="600"
		:title="computedTitle"
		content-class="px-2"
		@close="cancelDelete"
	>
		<template v-slot:default="{ expanded }">
			<div
				v-if="entity || customMessage"
				class="pa-3 px-4"
				:class="expanded ? 'justify-center' : ''"
			>
				<div>
					<svg class="icon" viewBox="0 0 56 56">
						<path
							d="M29.0044 11.5311C28.3641 11.2501 27.6354 11.2501 26.9951 11.5311C26.7789 11.6259 26.4518 11.8708 25.8991 12.6316C25.3493 13.3882 24.7103 14.4589 23.7892 16.0063L10.0467 39.0937C9.08871 40.7031 8.42474 41.8215 8.00559 42.6995C7.58247 43.5858 7.52449 44.0023 7.54705 44.2381C7.61499 44.948 7.98288 45.5951 8.55816 46.0166C8.74919 46.1566 9.1368 46.3198 10.1148 46.4095C11.0836 46.4984 12.3843 46.4999 14.2573 46.4999H41.7422C43.6152 46.4999 44.9159 46.4984 45.8847 46.4095C46.8627 46.3198 47.2503 46.1566 47.4413 46.0166C48.0166 45.5951 48.3845 44.948 48.4524 44.2381C48.475 44.0023 48.417 43.5858 47.9939 42.6995C47.5747 41.8215 46.9108 40.7031 45.9528 39.0937L32.2103 16.0063C31.2892 14.4589 30.6502 13.3882 30.1004 12.6316C29.5476 11.8708 29.2206 11.6259 29.0044 11.5311ZM25.7895 8.78397C27.1981 8.16576 28.8013 8.16576 30.21 8.78397C31.1678 9.20431 31.8807 9.97811 32.5274 10.8682C33.1678 11.7495 33.8763 12.9399 34.7495 14.4069L48.5697 37.6247C49.4794 39.153 50.2156 40.3898 50.7012 41.407C51.1897 42.4303 51.5409 43.457 51.4388 44.5238C51.2893 46.0857 50.48 47.5093 49.2144 48.4366C48.3499 49.07 47.288 49.2934 46.1588 49.397C45.0363 49.5 43.5971 49.5 41.8185 49.4999H14.181C12.4024 49.5 10.9631 49.5 9.8407 49.397C8.71145 49.2934 7.64962 49.07 6.78512 48.4366C5.5195 47.5093 4.71015 46.0857 4.56069 44.5238C4.45861 43.457 4.80974 42.4303 5.2983 41.407C5.78391 40.3898 6.52008 39.1531 7.42979 37.6248L21.25 14.4069C22.1232 12.9399 22.8317 11.7495 23.472 10.8682C24.1188 9.97811 24.8317 9.20431 25.7895 8.78397Z"
						/>
						<path
							d="M27.9997 19.4999C28.8282 19.4999 29.4997 20.1715 29.4997 20.9999V34.9999C29.4997 35.8284 28.8282 36.4999 27.9997 36.4999C27.1713 36.4999 26.4997 35.8284 26.4997 34.9999V20.9999C26.4997 20.1715 27.1713 19.4999 27.9997 19.4999Z"
						/>
						<path
							d="M29.7497 40.7499C29.7497 41.7164 28.9662 42.4999 27.9997 42.4999C27.0332 42.4999 26.2497 41.7164 26.2497 40.7499C26.2497 39.7834 27.0332 38.9999 27.9997 38.9999C28.9662 38.9999 29.7497 39.7834 29.7497 40.7499Z"
						/>
					</svg>
				</div>
				<div>
					<div class="py-3 body-1">{{ computedMessage }}</div>
					<div class="py-3">
						<slot name="entityDeleteMessageAppend"></slot>
					</div>
					<div>
						<v-btn :disabled="disabledButton" class="mr-2" color="error" @click="deleteEntity">
							{{ computedDeleteButtonLabel }}
							<v-progress-circular
								v-if="actionProgress"
								class="ml-2"
								color="white"
								indeterminate
								size="25"
								width="2"
							/>
						</v-btn>
						<cancel-action-button @cancelAction="cancelDelete" />
					</div>
				</div>
			</div>
		</template>
	</entity-dialog>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityDialog from './EntityDialog';
import CancelActionButton from './utils/CancelActionButton';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'EntityDelete',

	components: { EntityDialog, CancelActionButton },
	props: {
		entityDeleteDialog: {
			type: Boolean,
		},
		entity: {
			type: Object,
		},
		entityShortName: {
			type: String,
		},
		entityRepositoryName: {
			type: String,
		},
		parentEntityId: {
			type: String,
		},
		customMessage: {
			type: String,
		},
		cardWrapper: {
			type: Boolean,
			default: true,
		},
		showTitle: {
			type: Boolean,
			default: true,
		},
		customTitle: {
			type: String,
		},
		customDeleteButtonLabel: {
			type: String,
		},
		disabledButton: {
			type: Boolean,
		},
		expanded: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			actionProgress: false,
			callbackError: null,
			callbackErrorMessage: null,
		};
	},
	computed: {
		computedTitle() {
			return this.customTitle || this.$t('app.label.DELETE_ENTITY');
		},
		computedDeleteButtonLabel() {
			return this.customDeleteButtonLabel
				? this.customDeleteButtonLabel
				: this.$t('app.label.DELETE_ACTION');
		},
		computedMessage() {
			if (this.customMessage) {
				return this.customMessage;
			} else {
				let type = this.entityShortName
					? this.entityShortName
					: this.entity.type
					? this.entity.type
					: 'Entity';
				if (this.entity.id && this.entity.name) {
					return this.$t('app.notification.PERMANENT_DELETION_WITH_NAME_AND_ID', {
						type: this.$t(`app.dynamic.types.short.${type}`),
						name: this.entity.name,
						id: this.entity.id,
					});
				} else if (this.entity.id) {
					return this.$t('app.notification.PERMANENT_DELETION_WITH_ID', {
						type: this.$t(`app.dynamic.types.short.${type}`),
						id: this.entity.id,
					});
				} else if (this.entity.name) {
					return this.$t('app.notification.PERMANENT_DELETION_WITH_NAME', {
						type: this.$t(`app.dynamic.types.short.${type}`),
						name: this.entity.name,
					});
				} else {
					return this.$t('app.notification.PERMANENT_DELETION', {
						type: this.$t(`app.dynamic.types.short.${type}`),
					});
				}
			}
		},
	},
	methods: {
		deleteEntity() {
			if (this.entity) {
				if (this.entityRepositoryName) {
					this.actionProgress = true;
					let deletionKey = null;
					if (this.entity.id) {
						deletionKey = this.entity.id;
					} else if (this.entity.name) {
						deletionKey = this.entity.name;
					}
					RepositoryFactory.get(this.entityRepositoryName)
						.delete(deletionKey, this.parentEntityId)
						.then((_) => {
							this.$emit('entityDeleted', this.entity);
							EventBus.$emit('entity-deleted', cloneDeep(this.entity));
							this.actionProgress = false;
						})
						.catch((error) => {
							this.callbackError = error;
							this.callbackErrorMessage = error;
							this.actionProgress = false;
							EventBus.$emit('global-error', error);
						});
				} else {
					this.$emit('entityDeleteDelegate', this.entity);
				}
			}
		},
		cancelDelete() {
			this.$emit('disapprove-deletion');
			this.$emit('entityDeletionCancelled');
		},
	},
};
</script>

<style scoped>
.icon {
	width: 54px;
	height: 54px;
	fill: #4d4b4f;
}

.px-4 {
	display: flex;
	justify-content: space-between;
}
</style>
