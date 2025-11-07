<template>
	<div>
		<v-row v-if="!singleColumn" class="ma-0 pa-0">
			<v-col v-if="!hideTitle" cols="3" class="pr-2">
				<slot name="title">
					<div class="d-flex flex-row align-center">
						<span class="body-1 mr-1">{{ entity.name }}</span>
						<entity-id-field :entity-id="entity.id" hide-full-id />
					</div>
				</slot>
			</v-col>
			<v-col :cols="computedContentCols" class="pr-2">
				<v-row v-if="computedAnchors" class="pa-0 ma-0">
					<v-col :cols="$vuetify.breakpoint.mdAndDown ? 12 : 6" class="pa-0 ma-0">
						<slot name="detailsAnchor" :anchorHeaders="computedDetailsAnchorHeaders">
							<text-value-pair
								v-for="header in computedDetailsAnchorHeaders"
								v-show="header.display"
								:key="header.value"
								:highlighted="highlightFields && highlightFields.includes(header.value)"
								:align-value-right="header.align === 'right'"
							>
								<template v-slot:text>
									{{ header.text }}
								</template>
								<template v-slot:value>
									<slot :name="[`item.${header.value}`]" :item="entity" :header="header">
										<entity-flat-list-header-field-value
											:header="header"
											:entity="entity"
											:multiple-value-filters="multipleValueFilters"
											:render-full-timestamp="renderFullTimestamp"
										/>
									</slot>
								</template>
							</text-value-pair>
						</slot>
					</v-col>
					<v-col :cols="$vuetify.breakpoint.mdAndDown ? 12 : 6" class="pa-0 ma-0">
						<slot
							name="additionalDetailsAnchor"
							:anchorHeaders="computedAdditionalDetailsAnchorHeaders"
						>
							<text-value-pair
								v-for="header in computedAdditionalDetailsAnchorHeaders"
								v-show="header.display"
								:key="header.value"
								:highlighted="highlightFields && highlightFields.includes(header.value)"
								:align-value-right="header.align === 'right'"
							>
								<template v-slot:text>
									{{ header.text }}
								</template>
								<template v-slot:value>
									<slot :name="[`item.${header.value}`]" :item="entity" :header="header">
										<entity-flat-list-header-field-value
											:header="header"
											:entity="entity"
											:multiple-value-filters="multipleValueFilters"
											:render-full-timestamp="renderFullTimestamp"
										/>
									</slot>
								</template>
							</text-value-pair>
						</slot>
					</v-col>
				</v-row>
				<v-row v-if="computedAnchors" class="pa-0 ma-0">
					<v-col class="pa-0 ma-0">
						<v-card
							elevation="0"
							class="my-2 primary--text body-2 font-weight-bold py-1"
							@click="anchorShow = !anchorShow"
						>
							{{ anchorShow ? $t('app.label.SHOW_LESS') : $t('app.label.SHOW_MORE') }}
						</v-card>
					</v-col>
				</v-row>
				<v-row v-show="!computedAnchors || anchorShow" class="pa-0 ma-0">
					<v-col :cols="$vuetify.breakpoint.mdAndDown ? 12 : 6" class="pa-0 ma-0">
						<slot name="details" :header="computedDetailsHeaders">
							<text-value-pair
								v-for="header in computedDetailsHeaders"
								v-show="header.display"
								:key="header.value"
								:highlighted="highlightFields && highlightFields.includes(header.value)"
								:align-value-right="header.align === 'right'"
							>
								<template v-slot:text>
									{{ header.text }}
								</template>
								<template v-slot:value>
									<slot :name="[`item.${header.value}`]" :item="entity" :header="header">
										<entity-flat-list-header-field-value
											:header="header"
											:entity="entity"
											:multiple-value-filters="multipleValueFilters"
											:render-full-timestamp="renderFullTimestamp"
										/>
									</slot>
								</template>
							</text-value-pair>
						</slot>
					</v-col>
					<v-col :cols="$vuetify.breakpoint.mdAndDown ? 12 : 6" class="pa-0 ma-0">
						<template v-if="$vuetify.breakpoint.mdAndDown">
							<v-card
								elevation="0"
								class="my-1 d-flex flex-row align-center"
								:ripple="false"
								@click="additionalDetailHidden = !additionalDetailHidden"
							>
								<v-icon v-if="!additionalDetailHidden" size="20">
									{{ globalIcons.joystick.up }}
								</v-icon>
								<v-icon v-else size="20">{{ globalIcons.joystick.down }}</v-icon>
								<span class="mx-2 pigeon--text body-2 font-weight-bold">
									{{ $t('app.label.ADDITIONAL_DETAILS') }}
								</span>
							</v-card>
						</template>
						<div v-show="!additionalDetailHidden">
							<slot name="additionalDetails" :headers="computedAdditionalDetailsHeaders">
								<text-value-pair
									v-for="header in computedAdditionalDetailsHeaders"
									v-show="header.display"
									:key="header.value"
									:highlighted="highlightFields && highlightFields.includes(header.value)"
									:align-value-right="header.align === 'right'"
								>
									<template v-slot:text>
										{{ header.text }}
									</template>
									<template v-slot:value>
										<slot :name="[`item.${header.value}`]" :item="entity" :header="header">
											<entity-flat-list-header-field-value
												:header="header"
												:entity="entity"
												:multiple-value-filters="multipleValueFilters"
												:render-full-timestamp="renderFullTimestamp"
											/>
										</slot>
									</template>
								</text-value-pair>
							</slot>
						</div>
					</v-col>
				</v-row>
			</v-col>
			<v-col v-if="!disableActions" cols="1" class="d-flex align-center justify-end">
				<slot name="actions">
					<entity-management-actions
						:entity="entity"
						:no-edit="noEdit"
						:no-delete="noDelete"
						:show-extended-params="showExtendedParams"
						@openExtendedParams="$emit('openExtendedParams', $event)"
						@deleteManagedEntity="$emit('deleteManagedEntity', entity)"
						@editManagedEntity="$emit('editManagedEntity', entity)"
					>
						<template v-slot:entityManagementActionsAppend>
							<slot name="entityManagementActionsAppend" :entity="entity"></slot>
						</template>

						<template v-slot:entityManagementActionsPrepend>
							<slot name="entityManagementActionsPrepend" :entity="entity"></slot>
						</template>
					</entity-management-actions>
				</slot>
			</v-col>
		</v-row>
		<v-row v-else>
			<v-col cols="12">
				<slot name="details">
					<text-value-pair
						v-for="header in computedHeaders"
						:key="header.value"
						:highlighted="highlightFields && highlightFields.includes(header.value)"
						:align-value-right="header.align === 'right'"
					>
						<template v-slot:text>
							{{ header.text }}
						</template>
						<template v-slot:value>
							<slot :name="[`item.${header.value}`]" :item="entity" :header="header">
								<entity-flat-list-header-field-value
									:header="header"
									:entity="entity"
									:multiple-value-filters="multipleValueFilters"
									:render-full-timestamp="renderFullTimestamp"
								/>
							</slot>
						</template>
					</text-value-pair>
				</slot>
			</v-col>
		</v-row>
	</div>
</template>

<script>
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import EntityIdField from '@/components/commons/EntityIdField';
import { mapGetters } from 'vuex';
import TextValuePair from '@/components/commons/utils/TextValuePair';
import EntityFlatListHeaderFieldValue from '@/components/commons/EntityFlatListHeaderFieldValue';

export default {
	name: 'EntityFlatListHeader',
	components: {
		EntityFlatListHeaderFieldValue,
		TextValuePair,
		EntityIdField,
		EntityManagementActions,
	},
	props: {
		entity: {
			type: Object,
		},
		headersName: {
			type: String,
		},
		headersOverride: {
			type: Array,
		},
		singleColumn: {
			type: Boolean,
			default: false,
		},
		noEdit: {
			type: Boolean,
		},
		noDelete: {
			type: Boolean,
		},
		showExtendedParams: {
			type: Boolean,
		},
		ignoreDisplayProp: {
			type: Boolean,
			default: false,
		},
		highlightFields: {
			type: Array,
		},
		hideTitle: {
			type: Boolean,
			default: false,
		},
		disableActions: {
			type: Boolean,
			default: false,
		},
		multipleValueFilters: {
			type: Object,
		},
		renderFullTimestamp: {
			type: Boolean,
		},
	},
	data() {
		return {
			headers: null,
			additionalDetailHidden: false,
			anchorShow: false,
		};
	},
	computed: {
		computedHeaders() {
			return this.headers
				.filter((el) => el.display || this.ignoreDisplayProp)
				.map((el) => {
					if (this.$vuetify.breakpoint.mdAndUp) {
						return {
							...el,
							align: 'right',
						};
					}
					return el;
				});
		},
		computedDetailsAnchorHeaders() {
			return this.headers
				.filter((el) => {
					return !['id'].includes(el.value) && !el.additionalDetails && el.anchor;
				})
				.map((el) => {
					if (this.$vuetify.breakpoint.mdAndDown) {
						return {
							...el,
							align: 'right',
						};
					}
					return el;
				});
		},
		computedDetailsHeaders() {
			return this.headers
				.filter((el) => {
					return !['id'].includes(el.value) && !el.additionalDetails && !el.anchor;
				})
				.map((el) => {
					if (this.$vuetify.breakpoint.mdAndDown) {
						return {
							...el,
							align: 'right',
						};
					}
					return el;
				});
		},
		computedAdditionalDetailsAnchorHeaders() {
			return this.headers
				.filter((el) => {
					return !['id'].includes(el.value) && el.additionalDetails && el.anchor;
				})
				.map((el) => {
					if (this.$vuetify.breakpoint.mdAndDown) {
						return {
							...el,
							align: 'right',
						};
					}
					return el;
				});
		},
		computedAdditionalDetailsHeaders() {
			return this.headers
				.filter((el) => {
					return !['id'].includes(el.value) && el.additionalDetails && !el.anchor;
				})
				.map((el) => {
					if (this.$vuetify.breakpoint.mdAndDown) {
						return {
							...el,
							align: 'right',
						};
					}
					return el;
				});
		},
		computedContentCols() {
			if (this.hideTitle) {
				if (this.disableActions) {
					return 12;
				} else {
					return 11;
				}
			} else {
				if (this.disableActions) {
					return 9;
				} else {
					return 8;
				}
			}
		},
		computedAnchors() {
			return (
				this.computedDetailsAnchorHeaders.length > 0 ||
				this.computedAdditionalDetailsAnchorHeaders.length > 0
			);
		},
	},
	watch: {
		headersName: {
			handler(newValue) {
				if (this.headersOverride) {
					this.headers = this.headersOverride;
				} else {
					let conf = ConfigurationFactory.get(newValue, 'ui');
					if (Array.isArray(conf)) {
						this.headers = conf;
					} else {
						this.headers = conf.headers;
					}
				}
			},
			immediate: true,
			deep: true,
		},
		headersOverride() {
			this.headers = this.headersOverride;
		},
		'$vuetify.breakpoint.mdAndDown'(newValue, oldValue) {
			if (newValue && !oldValue) {
				this.additionalDetailHidden = true;
			} else if (oldValue && !newValue) {
				this.additionalDetailHidden = false;
			}
		},
	},
};
</script>

<style scoped></style>
