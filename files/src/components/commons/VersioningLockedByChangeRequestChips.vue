<template>
	<v-chip v-if="computedLock" :color="computedLock.color" :small="!xSmall" :x-small="xSmall" dark>
		<v-icon :small="!xSmall" :x-small="xSmall" left>{{ computedLock.icon }}</v-icon>
		{{ computedLock.message }}
	</v-chip>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'VersioningLockedByChangeRequestChips',
	props: {
		entity: {
			type: Object,
		},
		changeRequestId: {
			type: String,
		},
		showUnlock: {
			type: Boolean,
		},
		xSmall: {
			type: Boolean,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		computedLock() {
			if (this.entity) {
				if (this.entity['lockedByChangeRequestId']) {
					let unlock =
						this.showUnlock && this.entity['lockedByChangeRequestId'] === this.changeRequestId;
					return {
						color: unlock ? 'green lighten-2' : 'purple darken-4',
						message: this.$t('app.label.LOCKED_BY', {
							name: this.getChangeRequestById(this.entity['lockedByChangeRequestId']).name,
						}),
						icon: unlock ? 'mdi-lock-open' : 'mdi-lock',
					};
				} else {
					return null;
				}
			}
			return {
				color: 'red darken-4',
				message: this.$t('app.error.CANNOT_PERFORM_LOCK_CHECK'),
			};
		},
	},
};
</script>

<style scoped></style>
