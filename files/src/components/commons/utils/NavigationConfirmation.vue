<template>
	<entity-dialog v-model="dialog" :width="600" :title="$t('app.label.NAVIGATE')" @close="cancel">
		<template v-if="entity">
			<div class="my-4">
				{{
					$t('app.notification.NAVIGATION_CONFIRMATION', {
						type: entityTypeName,
						name: entity.name,
					})
				}}
			</div>
			<div class="d-flex justify-end">
				<v-btn
					color="primary"
					text
					name="navigation-confirmation-cancel"
					aria-label="navigation-confirmation-cancel"
					@click="cancel"
				>
					{{ $t('app.label.CANCEL_ACTION') }}
				</v-btn>
				<v-btn
					color="primary"
					class="mr-2"
					name="navigation-confirmation-cancel"
					aria-label="navigation-confirmation-cancel"
					@click="navigate"
				>
					{{ $t('app.label.GO') }}
				</v-btn>
			</div>
		</template>
	</entity-dialog>
</template>

<script>
import EntityDialog from '@/components/commons/EntityDialog';
import { EntityRouteResolver } from '@/utils/TypeRouteList';

export default {
	name: 'NavigationConfirmation',
	components: { EntityDialog },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		entity: {
			type: Object,
		},
		entityTypeName: {
			type: String,
		},
	},
	data() {
		return {
			dialog: false,
		};
	},
	computed: {
		computedRoute() {
			return EntityRouteResolver.resolveRouteForEntity(this.entity);
		},
	},
	watch: {
		value: {
			handler(newValue) {
				this.dialog = newValue;
			},
			immediate: true,
		},
	},
	methods: {
		navigate() {
			EntityRouteResolver.navigateToEntity(this.entity, this.computedRoute)
				.then((_) => {
					this.dialog = false;
					this.$emit('navigation-done');
				})
				.catch((_) => {
					this.dialog = false;
					this.$emit('navigation-canceled');
				});
		},
		cancel() {
			this.dialog = false;
			this.$emit('navigation-canceled');
		},
	},
};
</script>

<style scoped></style>
