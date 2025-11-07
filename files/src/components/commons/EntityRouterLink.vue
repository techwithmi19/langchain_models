<template>
	<div
		v-if="entity && computedRoute"
		:class="icon && iconLabel ? 'd-flex flex-row align-center' : ''"
	>
		<slot name="prefix"></slot>
		<template
			v-if="
				!computedAccess &&
				getDefaultConfigurationValueByName('highlightInaccessibleLinks') === 'Enabled'
			"
		>
			<v-icon size="15" class="mr-1">{{ globalIcons.actions.lock }}</v-icon>
		</template>
		<div v-bind:class="{ 'd-flex': displayFlex }">
			<a
				v-if="!noText && !card"
				:name="computedRoute.name"
				:aria-label="computedRoute.name"
				class="hyperlink"
				@click.stop="navigate(computedRoute)"
			>
				<slot>
					<template v-if="noTextTruncate">
						{{ computedLabel }}
					</template>
					<entity-truncated-field
						v-else
						:field-text="computedLabel && computedLabel.toString()"
						:id="entity.id + computedLabel"
						hide-copy
					/>
				</slot>
			</a>
			<span v-if="entity?.wpsId">{{ `(${entity?.wpsId})` }}</span>
		</div>
		<slot name="postfix"></slot>
		<template v-if="icon">
			<div v-if="iconLabel && !iconLabelLeft" class="mr-2">{{ entity.name }}</div>
			<v-btn
				icon
				:small="iconSmall"
				:disabled="false"
				:name="computedRoute.name"
				:aria-label="computedRoute.name"
				@click.stop="navigate(computedRoute)"
			>
				<v-icon :small="iconSmall" :size="iconSize" :color="iconColor">
					{{ globalIcons.link.field }}
				</v-icon>
			</v-btn>
			<div v-if="iconLabel && iconLabelLeft" class="ml-2">{{ entity.name }}</div>
		</template>
		<template v-else-if="card">
			<v-card
				class="flex-grow-1"
				:class="cardClass"
				:name="computedRoute.name"
				:aria-label="computedRoute.name"
				@click.stop="navigate(computedRoute)"
			>
				<slot name="card" :route="computedRoute" :entity="entity"></slot>
			</v-card>
		</template>

		<template v-if="requestNavigationConfirmation">
			<entity-dialog
				v-model="navigationConfirmationDialog"
				:title="$t('app.label.NAVIGATE')"
				@close="discardNavigationConfirmationDialog"
			>
				<template v-if="entity">
					<div class="my-4 body-1 black--text">
						{{
							$t('app.notification.NAVIGATION_CONFIRMATION', {
								type: entity.type ? $t(`app.dynamic.types.full.${entity.type}`) : '',
								name: entity.name,
							})
						}}
					</div>
					<div class="d-flex justify-end pb-1">
						<secondary-button
							name="navigation-confirmation-cancel"
							aria-label="navigation-confirmation-cancel"
							class="mr-2"
							@click="cancelNavigation"
						>
							{{ $t('app.label.CANCEL_ACTION') }}
						</secondary-button>
						<v-btn
							color="primary"
							class="mr-2"
							name="navigation-confirmation-cancel"
							aria-label="navigation-confirmation-cancel"
							@click="confirmNavigation"
						>
							{{ $t('app.label.GO') }}
						</v-btn>
					</div>
				</template>
			</entity-dialog>
		</template>
	</div>
	<div v-else-if="!noText">{{ computedTextLabel }}</div>
</template>

<script>
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters, mapState } from 'vuex';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import { resolveRouteAccess } from '@/plugins/casl/route-access-resolver';
import EntityDialog from '@/components/commons/EntityDialog';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import get from 'lodash-es/get';

export default {
	name: 'EntityRouterLink',
	components: { SecondaryButton, EntityDialog, EntityTruncatedField },
	mixins: {},
	props: {
		entity: {
			type: Object,
		},
		nameKey: {
			type: String,
			default: 'name',
		},
		displayFlex: {
			type: Boolean,
			default: false,
		},
		title: {
			type: String,
		},
		icon: {
			type: Boolean,
			default: false,
		},
		card: {
			type: Boolean,
			default: false,
		},
		iconSmall: {
			type: Boolean,
			default: false,
		},
		iconSize: {
			type: String,
			default: '',
		},
		iconColor: {
			type: String,
			default: '',
		},
		iconLabel: {
			type: Boolean,
			default: false,
		},
		iconLabelLeft: {
			type: Boolean,
		},
		cardClass: {
			type: String,
		},
		noText: {
			type: Boolean,
			default: false,
		},
		typeOverride: {
			type: String,
		},
		linkTypeOverrideFromEntityField: {
			type: String,
		},
		requestNavigationConfirmation: {
			type: Boolean,
		},
		noTextTruncate: {
			type: Boolean,
		},
		route: {
			type: String,
		},
	},
	data() {
		return {
			navigationConfirmationDialog: false,
			navigationConfirmed: false,
		};
	},
	computed: {
		computedTypeOverride() {
			if (this.typeOverride && this.linkTypeOverrideFromEntityField) {
				console.error(
					'It must be one of props (typeOverride and linkTypeOverrideFromEntityField) filled only'
				);
			}
			if (this.typeOverride) {
				return this.typeOverride;
			}
			if (this.linkTypeOverrideFromEntityField) {
				return this.entity[this.linkTypeOverrideFromEntityField];
			}
			return null;
		},
		computedRoute() {
			return this.route
				? EntityRouteResolver._resolveTypeRoute(this.route, this.entity, this.entity.type)
				: EntityRouteResolver.resolveRouteForEntity(
						this.entity,
						this.computedTypeOverride,
						this.nameKey
				  );
		},
		computedLabel() {
			if (this.title) {
				return this.title;
			} else {
				if (this.entity?.defaultPP) {
					return `${this.entity[this.nameKey]} (Default)`;
				} else {
					if (this.nameKey.includes('.')) {
						return this.labelFromComplexNameKey(this.entity, this.nameKey);
					} else {
						return this.entity[this.nameKey];
					}
				}
			}
		},
		computedTextLabel() {
			return this.title ? this.title : this.entity ? this.entity[this.nameKey] : '';
		},
		computedAccess() {
			return resolveRouteAccess(this.computedRoute);
		},
		...mapState('applicationState', {
			textMaxLength: 'textMaxLength',
		}),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
	},
	methods: {
		navigate(route) {
			if (this.requestNavigationConfirmation && !this.navigationConfirmed) {
				this.navigationConfirmationDialog = true;
			} else {
				this.updateLastVisited(route);

				this.$router
					.push(route)
					.then((_) => {})
					.catch((error) => {})
					.finally((_) => {
						if (route.meta && route.meta.openInNewTab) {
							EventBus.$emit('add-global-tab', {
								entity: this.entity,
								route: route,
								fullPath: route['fullPath'],
							});
						}
					});
			}
		},
		updateLastVisited(to) {
			this.$store.dispatch('history/recordLastVisited', {
				path: to.fullPath,
				name: to?.params?.name,
				title: to.params && to.params.id ? to.params.name : to.meta.title,
				subTitle: to.name,
				action: 'view',
				id: to?.params?.id,
				type: to?.params?.type,
				changeRequestId: to?.params?.changeRequestId,
			});
		},
		discardNavigationConfirmationDialog() {
			this.navigationConfirmed = false;
			this.navigationConfirmationDialog = false;
		},
		confirmNavigation() {
			this.navigationConfirmationDialog = false;
			this.navigationConfirmed = true;
			this.navigate(this.computedRoute);
		},
		cancelNavigation() {
			this.navigationConfirmationDialog = false;
			this.navigationConfirmed = false;
		},
		labelFromComplexNameKey(entity, nameKey) {
			let currentEntity = entity;
			nameKey.split('.').forEach((key) => {
				currentEntity = currentEntity[key];
			});
			return currentEntity;
		},
	},
};
</script>

<style scoped></style>
