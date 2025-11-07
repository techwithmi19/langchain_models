<template>
	<div :ref="entity?.id + entityValue">
		<slot name="appendTop" :entityValue="entityValue" :entityValueObject="entityValueObject"></slot>

		<template
			v-if="definition.type !== 'object' && entityValue !== null && entityValue !== undefined"
		>
			<template v-if="definition.type === 'bool' || definition.type === 'checkbox'">
				<template v-if="!renderBoolAsIcon">
					{{ entityValue ? $t('app.label.YES') : $t('app.label.NO') }}
				</template>
				<v-icon v-else-if="entityValue" color="blue-grey">
					{{ globalIcons.actions.confirm }}
				</v-icon>
			</template>
			<template v-else-if="['money', 'money-input'].includes(definition.type)">
				<!--				{{ $n(entityValue) }}-->
				<entity-money-field
					:value="entityValue"
					:definition="definition"
					:entity="entityMultiValue ? { ...entity, _multiValue_: entityMultiValue } : entity"
				/>
			</template>
			<template
				v-else-if="
					['datetime', 'dateTime', 'dateTime-input', 'datetime-input', 'date'].includes(
						definition.type
					)
				"
			>
				<entity-timestamp-field :field="entityValue" :display-full-timezone="renderFullTimestamp" />
			</template>
			<template v-else-if="['date', 'date-input'].includes(definition.type)">
				<span v-if="entityValue.length === 1">-</span
				><entity-date-field v-else :field="entityValue" />
			</template>
			<template v-else-if="definition.type === 'list'" class="d-flex flex-column">
				<template v-if="definition.multiple || definition.array">
					<template v-for="listItem of entityValue">
						<!--						<v-chip :key="listItem" label small class="ma-1">-->
						<!--							{{ getDictionaryListValueText(definition.listName, listItem) }}-->
						<!--						</v-chip>-->
						<div :key="listItem" class="d-flex flex-row align-center">
							<!--							<v-icon size="16" class="mr-1">{{ globalIcons.actions.confirm }}</v-icon>-->
							<span
								v-if="
									getDictionaryListValueText(definition.listName, listItem).length <
									getTextMaxLength
								"
							>
								{{ getDictionaryListValueText(definition.listName, listItem) }}
							</span>
							<entity-truncated-field
								v-else
								:id="entity?.id + entityValue"
								:field-text="getDictionaryListValueText(definition.listName, listItem)"
								:max-length-override="valueTextTruncateLength"
							/>
						</div>
					</template>
				</template>
				<template v-else>
					<template
						v-if="
							getDictionaryListValueText(definition.listName, entityValue).length < getTextMaxLength
						"
					>
						{{ getDictionaryListValueText(definition.listName, entityValue) }}
					</template>
					<entity-truncated-field
						v-else
						:id="entity?.id + entityValue"
						:field-text="getDictionaryListValueText(definition.listName, entityValue)"
						:max-length-override="valueTextTruncateLength"
					/>
				</template>
			</template>
			<template v-else-if="definition.type === 'tags'">
				<v-chip
					v-for="tag of entityValue"
					:key="tag?.id || tag"
					x-small
					:class="{
						tagChipClass: tagChipClass,
						'tag-chip': !tagChipClass,
						'chip-text-color': tag?.['operation'] === 'added',
					}"
					label
				>
					<span
						:class="{
							'chip-text-color': tag?.['operation'] === 'added',
							'delete-chip': tag?.['operation'] === 'removed',
						}"
					>
						{{ !definition.hideHash ? `#${tag}` : tag?.name || tag }}</span
					>
				</v-chip>
			</template>
			<template v-else-if="definition.type === 'storeReference'">
				<template v-if="definition.multiple || definition.array" class="d-flex flex-column">
					<div
						v-for="reference of entityValue"
						:key="reference"
						class="d-flex flex-row align-center"
					>
						<v-icon size="16" class="mr-1">{{ globalIcons.actions.confirm }}</v-icon>
						<entity-router-link
							v-if="definition.link"
							:entity="getStoreReferenceValue(definition.storeReferenceName, reference)"
							:request-navigation-confirmation="requestNavigationConfirmation"
						/>
						<span v-else>
							{{ getStoreReferenceValue(definition.storeReferenceName, reference)['name'] }}
						</span>
					</div>
				</template>
				<template v-else>
					<!--				v-if="definition.link"-->
					<entity-router-link
						:entity="getStoreReferenceValue(definition.storeReferenceName, entityValue)"
						:request-navigation-confirmation="requestNavigationConfirmation"
					/>
					<!--				<span v-else>-->
					<!--					{{ getStoreReferenceValue(definition.storeReferenceName, entityValue)['name'] }}-->
					<!--				</span>-->
				</template>
			</template>
			<template v-else-if="definition.type === 'percentage'">
				{{ `${entityValue}%` }}
			</template>
			<template v-else-if="definition.type === 'url'">
				<a :href="entityValue" target="_blank" class="hyperlink">
					<v-icon small>{{ globalIcons.link.field }}</v-icon>
				</a>
			</template>
			<template
				v-else-if="
					definition.type === 'text' ||
					['text-input', 'text-description', 'number-input'].includes(definition.type)
				"
			>
				<template v-if="definition.link">
					<entity-router-link
						:entity="entityValueObject"
						:type-override="definition.linkTypeOverride"
						:name-key="definition.nameKey"
						:icon="definition.renderLinkAsIcon"
						icon-size="18"
						icon-label
						icon-label-left
						icon-color="primary"
						:no-text="definition.renderLinkAsIcon"
						:class="definition.renderLinkAsIcon ? 'justify-end' : ''"
						:request-navigation-confirmation="requestNavigationConfirmation"
					>
						<template v-slot:postfix>
							<template
								v-if="
									definition.appendTextKey &&
									getRawObjectNameByNameKey(entityValueObject, definition.appendTextKey)
								"
							>
								<span class="pigeon--text body-2">
									{{ $t(`app.dynamic.tmo.label.${definition.appendedText}`) }}
								</span>
							</template>
						</template>
					</entity-router-link>
					<template v-if="definition.displayLinkType">
						<div style="overflow: hidden !important" class="pigeon--text body-2">
							{{ $t(`app.dynamic.types.full.${entityValueObject.type}`) }}
						</div>
					</template>
				</template>

				<template v-else-if="definition.dialogView">
					<a
						class="hyperlink"
						@click="
							() => {
								textDialogView = true;
							}
						"
					>
						{{ $t('app.label.VIEW') }}
					</a>
				</template>
				<template v-else-if="isNaN(entityValue)">
					<template v-if="definition.multiple || definition.array">
						<template
							v-if="computedMultipleTextEntity.length <= getTextMaxLength || noTextTruncate"
						>
							{{ computedMultipleTextEntity }}
						</template>
						<entity-truncated-field
							v-else
							:id="entity?.id + entityValue"
							:field-text="computedMultipleTextEntity"
							:max-length-override="valueTextTruncateLength"
						/>
					</template>
					<template v-else>
						<template
							v-if="
								entityValue.length <=
									(definition.type === 'text-description' ? 500 : getTextMaxLength) ||
								noTextTruncate
							"
						>
							<template
								v-if="
									entityValue?.split('—')?.length === 2 &&
									entityValue?.split('—')[1].trim() === 'undefined'
								"
							>
								{{ entityValue.split('—')[0] }} — <v-icon>mdi-infinity</v-icon>
							</template>
							<entity-truncated-field
								v-else
								:id="entity?.id + entityValue"
								:max-length-override="
									definition.type === 'text-description' || noTextTruncate
										? 10000
										: valueTextTruncateLength
								"
								:field-text="entityValue"
								:isTextTruncate="isTextTruncate"
								:isMultiline="isMultiline"
							/>
						</template>
						<entity-truncated-field
							v-else
							:id="entity?.id + entityValue"
							:field-text="entityValue"
							:max-length-override="
								definition.type === 'text-description' || noTextTruncate
									? 10000
									: valueTextTruncateLength
							"
							:hide-tooltip="definition.type === 'text-description'"
							:isTextTruncate="isTextTruncate"
							:isMultiline="isMultiline"
						/>
					</template>
				</template>
				<template v-else-if="definition.multiple || definition.array">
					{{ computedMultipleTextEntity }}
				</template>
				<entity-truncated-field
					v-else
					:id="entity?.id + entityValue"
					:field-text="getValue(entityValue)"
					:hide-tooltip="definition.type === 'text-description'"
					:max-length-override="
						definition.type === 'text-description ' || noTextTruncate
							? 10000
							: valueTextTruncateLength
					"
					:isTextTruncate="isTextTruncate"
				/>
			</template>
			<template v-else-if="definition.type === 'id'">
				<entity-id-field :entity-id="entityValueNew" />
			</template>
			<template v-else-if="['json', 'collection'].includes(definition.type)">
				<a class="hyperlink" @click.stop="openJsonDialog"> {{ $t('app.label.JSON') }}</a>
			</template>
			<template
				v-else-if="['reference', 'dynamic-reference'].includes(definition.type) && fetchReference"
			>
				<template v-if="definition.multiple || definition.array">
					<div v-for="id of entityValue" :key="id" class="d-flex flex-row align-center">
						<v-icon size="16" class="mr-1">{{ globalIcons.actions.confirm }}</v-icon>
						<promise-renderer-with-cache
							v-if="fetchReference"
							:repository-name="computedReferenceRepositoryName"
							:entity-id="id"
							:entity-parent-id="entityReferenceSubResourceParentKey"
							:entity-change-request-id="entityChangeRequestId"
							:entity-type="definition.referenceType"
						>
							<template v-slot:result="{ value }">
								<template v-if="value">
									<template v-if="definition.link">
										<entity-router-link
											:entity="value"
											:title="value.name"
											:no-text-truncate="definition.noTextTruncate"
											:link-type-override-from-entity-field="definition.linkTypeFromEntityField"
											:request-navigation-confirmation="requestNavigationConfirmation"
										/>
									</template>
									<template v-else>
										{{ value.name }}
									</template>
								</template>
								<template v-else>
									{{ id }}
								</template>
							</template>

							<template v-slot:error="{ error }">
								{{ id }}
								<template v-if="error">
									<tooltip-with-copy :message="error">
										<template v-slot:activator>
											<!--											<v-icon small color="red">-->
											<!--												{{ globalIcons.label.alert }}-->
											<!--											</v-icon>-->
										</template>
									</tooltip-with-copy>
								</template>
							</template>
						</promise-renderer-with-cache>

						<span v-else>{{ id }}</span>
					</div>
				</template>
				<template v-else>
					<promise-renderer-with-cache
						v-if="fetchReference"
						:repository-name="computedReferenceRepositoryName"
						:entity-id="entityValue"
						:entity-parent-id="entityReferenceSubResourceParentKey"
						:entity-change-request-id="entityChangeRequestId"
						:entity-type="definition.referenceType"
					>
						<template v-slot:result="{ value }">
							<template v-if="value">
								<template v-if="definition.link">
									<entity-router-link
										:entity="value"
										:title="value.name"
										:type-override="definition.linkTypeOverride"
										:link-type-override-from-entity-field="definition.linkTypeFromEntityField"
										:request-navigation-confirmation="requestNavigationConfirmation"
										:no-text-truncate="definition.noTextTruncate"
									/>
									<template v-if="definition.displayLinkType">
										<div style="overflow: hidden !important" class="pigeon--text body-2">
											{{ $t(`app.dynamic.types.full.${value.type}`) }}
										</div>
									</template>
								</template>
								<template v-else>
									{{ value.name }}
								</template>
							</template>
							<template v-else>
								{{ entityValue }}
							</template>
						</template>

						<template v-slot:error="{ error }">
							<span>{{ entityValue }}</span>
							<template v-if="error">
								<tooltip-with-copy :message="error">
									<template v-slot:activator>
										<!--										<v-icon small color="red">-->
										<!--											{{ globalIcons.label.alert }}-->
										<!--										</v-icon>-->
									</template>
								</tooltip-with-copy>
							</template>
						</template>
					</promise-renderer-with-cache>

					<template v-else>
						{{ entityValue }}
					</template>
				</template>
			</template>
			<template v-else-if="definition.type === 'map'">
				<v-row v-if="definition.mapFields" class="ma-0 py-1 px-0" align="center">
					<v-col class="ma-0 pa-0 pigeon--text">
						{{ definition.mapFields[0].text }}
					</v-col>
					<v-col class="ma-0 pl-2 pr-0 py-0 pigeon--text">
						{{ definition.mapFields[1].text }}
					</v-col>
				</v-row>
				<v-row
					v-for="key of Object.keys(entityValue)"
					:key="`__map__v_${key}`"
					class="ma-0 py-1 px-0"
					align="center"
				>
					<v-col class="ma-0 pa-0">
						{{ key }}
					</v-col>
					<v-col class="ma-0 pl-2 pr-0 py-0">
						{{ entityValue[key] }}
					</v-col>
				</v-row>
			</template>
			<!--			<template v-else-if="definition.type === 'collection'">-->
			<!--				<template v-if="entityValue && entityValue.length > 0">-->
			<!--					<template v-for="[idx, item] of entityValue.entries()">-->
			<!--						<div :key="`coll__field__${idx}`">-->
			<!--							{{ item }}-->
			<!--						</div>-->
			<!--					</template>-->
			<!--				</template>-->
			<!--			</template>-->
			<template v-else-if="definition.type === 'extendedParameters'">
				<entity-value-render-ext-params :entity="entity" render-key-value />
			</template>
			<template v-else-if="definition.type === 'jiraLink'">
				<promise-renderer-with-cache repository-name="repoJiraLink" :entity-id="entityValue">
					<template v-slot:result="{ value }">
						<template v-if="value">
							<a :href="entityValue" target="_blank">{{ value['fields'].summary }} </a>
						</template>
					</template>

					<template v-slot:error="{ error }">
						<a :href="entityValue" target="_blank">{{ entityValue }} </a>
						<template v-if="error">
							<tooltip-with-copy :message="error">
								<template v-slot:activator>
									<!--									<v-icon small color="red">-->
									<!--										{{ globalIcons.label.alert }}-->
									<!--									</v-icon>-->
								</template>
							</tooltip-with-copy>
						</template>
					</template>
				</promise-renderer-with-cache>
			</template>
			<template v-else-if="definition.type === 'color-status'">
				<status-chips-component :dictionary-type="definition.listName" :status-id="entityValue" />
			</template>
			<template v-else>
				<template v-if="Array.isArray(entityValue)">
					<template v-for="val of entityValue">
						<template v-if="definition.chips">
							<v-chip :key="val" small class="mr-1 mb-1">{{ val }}</v-chip>
						</template>
						<template v-else>
							<entity-truncated-field
								:key="val"
								:id="entity?.id + entityValue"
								:field-text="val"
								:max-length-override="
									definition.type === 'text-combo' ? 10000 : valueTextTruncateLength
								"
								:isDraftValue="isDraftValue"
							/>
						</template>
					</template>
				</template>
				<entity-truncated-field v-else :field-text="entityValue" :id="entity?.id + entityValue" />
			</template>
		</template>
		<template
			v-else-if="
				definition.type === 'object' &&
				entityValueObjectRaw !== null &&
				entityValueObjectRaw !== undefined
			"
		>
			<template v-if="definition.objectStoreName && definition.objectIdKey">
				<template v-if="definition.multiple || definition.array">
					<template v-for="object of entityValueObjectRaw">
						<entity-router-link
							v-if="definition.link"
							:key="object?.id + '__' + object?.name"
							:entity="
								getStoreReferenceValue(definition.objectStoreName, object[definition.objectIdKey])
							"
							:request-navigation-confirmation="requestNavigationConfirmation"
						/>
						<span v-else :key="object?.id + '_' + object?.name">
							{{
								getStoreReferenceValue(definition.objectStoreName, object[definition.objectIdKey])[
									'name'
								]
							}}
						</span>
					</template>
				</template>
				<template v-else></template>
			</template>
			<template v-else>
				<template v-if="definition.multiple || definition.array">
					<span
						v-for="object of entityValueObjectRaw"
						:key="object?.id + '_' + object?.name"
						class="py-1"
					>
						<entity-router-link
							v-if="definition.link"
							:entity="object"
							:request-navigation-confirmation="requestNavigationConfirmation"
						/>
						<template v-else-if="definition.objectNameKey">
							{{ getRawObjectNameByNameKey(object, definition.objectNameKey) }}
						</template>
						<template v-else>
							<div>{{ object['name'] }}</div>
						</template>
					</span>
				</template>
				<template v-else>
					{{ entityValueObjectRaw }}
				</template>
			</template>
		</template>
		<!-- eslint-disable-next-line -->
		<template v-else-if="renderNullValue">&mdash;</template>
		<template v-else></template>

		<slot
			name="appendBottom"
			:entityValue="entityValue"
			:entityValueObject="entityValueObject"
		></slot>

		<entity-dialog
			v-if="['json', 'collection'].includes(definition.type)"
			v-model="jsonDialog"
			:title="
				$t('app.label.JSON_FIELD_LABEL', {
					name: $t(`app.dynamic.fields.${definition.text}`),
				})
			"
			@close="closeJsonDialog"
		>
			<template v-slot:default>
				<vue-perfect-scrollbar :settings="jsonScrollSettings" style="max-width: 97%; height: 97%">
					<pre class="py-4">{{ entityValue }}</pre>
				</vue-perfect-scrollbar>
			</template>
		</entity-dialog>

		<entity-dialog
			v-if="definition.type === 'text' && definition.dialogView"
			v-model="textDialogView"
			:title="`Text: ${definition.text}`"
			@close="closeTextDialog"
		>
			<div style="white-space: pre-line">{{ entityValue }}</div>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import EntityTimestampField from '@/components/commons/EntityTimestampField';
import EntityDateField from '@/components/commons/EntityDateField';
import isArray from 'lodash-es/isArray';
import get from 'lodash-es/get';
import EntityDialog from '@/components/commons/EntityDialog';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import EntityIdField from '@/components/commons/EntityIdField';
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityValueRenderExtParams from '@/components/commons/EntityValueRenderExtParams';
import TooltipWithCopy from '@/components/commons/utils/TooltipWithCopy';
import StatusChipsComponent from '@/components/commons/StatusChipsComponent';

export default {
	name: 'EntityValueRender',
	components: {
		TooltipWithCopy,
		EntityValueRenderExtParams,
		EntityMoneyField,
		EntityIdField,
		PromiseRendererWithCache,
		// PromiseRenderer,
		EntityDialog,
		EntityDateField,
		EntityTimestampField,
		EntityTruncatedField,
		EntityRouterLink,
		VuePerfectScrollbar,
		StatusChipsComponent,
	},
	props: {
		entity: {
			type: Object,
		},
		definition: {
			type: Object,
		},
		renderBoolAsIcon: {
			type: Boolean,
		},
		renderNullValue: {
			type: Boolean,
		},
		renderFullTimestamp: {
			type: Boolean,
		},
		fetchReference: {
			type: Boolean,
			default: false,
		},
		noTextTruncate: {
			type: Boolean,
			default: false,
		},
		valueTextTruncateLength: {
			type: Number,
		},
		tagChipClass: {
			type: String,
		},
		multipleValueFilters: {
			type: Object,
		},
		requestNavigationConfirmation: {
			type: Boolean,
		},
		isTextTruncate: {
			type: Boolean,
			default: false,
		},
		isMultiline: {
			type: Boolean,
			default: false,
		},
		isDraftValue: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			jsonDialog: false,
			jsonScrollSettings: {},
			textDialogView: false,
		};
	},
	computed: {
		computedReferenceRepositoryName() {
			if (this.definition.type === 'reference') {
				return this.definition.referenceRepositoryName;
			} else if (this.definition.type === 'dynamic-reference') {
				return TypeMetaFactory.getRepoName(
					get(this.entity, this.definition.referenceTypeFieldValue)
				);
			} else {
				return null;
			}
		},
		entityValueNew() {
			if (this.entityMultiValue) {
				return get(this.entityMultiValue, this.definition.value);
			}

			if (this.definition.valueKey) {
				return get(this.entity, this.definition.valueKey);
			}

			if (
				(this.definition.value.startsWith('extendedParameters.') &&
					this.definition.type !== 'extendedParameters') ||
				this.definition.isExtended
			) {
				return get(this.entity, this.definition.value)?.[0];
			} else {
				return get(this.entity, this.definition.value);
			}
		},
		entityMultiValue() {
			if (this.definition['multiValue'] && this.definition['multiValueFilterKey']) {
				if (
					this.multipleValueFilters &&
					this.multipleValueFilters[this.definition['multiValueFilterKey']]
				) {
					let fn = this.multipleValueFilters[this.definition['multiValueFilterKey']];
					let selectedValue = fn(get(this.entity, this.definition['multiValue']));
					if (selectedValue) {
						return selectedValue;
					} else {
						return 'No multi value selected';
					}
				} else {
					return 'No multi filter';
				}
			}

			return null;
		},
		entityValue() {
			if (this.entity && this.definition.type !== 'object') {
				return this.entityValueNew === 0 && typeof this.entityValueNew !== 'object'
					? this.entityValueNew.toString()
					: this.entityValueNew;
			} else {
				return null;
			}
		},
		computedMultipleTextEntity() {
			if (this.definition.type === 'text' && (this.definition.multiple || this.definition.array)) {
				return this.entityValue.join(', ');
			}
			return null;
		},
		entityValueObject() {
			if (this.entity && this.definition.link) {
				if (this.definition.type !== 'object' && this.definition.type !== 'extendedParameters') {
					if (this.definition.value.includes('.')) {
						let pathComponents = this.definition.value.split('.');
						pathComponents.pop();
						let pathToObject;
						for (let comp of pathComponents) {
							if (pathToObject) {
								pathToObject = `${pathToObject}.${comp}`;
							} else {
								pathToObject = comp;
							}
						}
						return get(this.entity, pathToObject);
					} else {
						if (this.entity.item) {
							return this.entity.item;
						} else {
							return this.entity;
						}
					}
				} else {
					let objectRaw = get(this.entity, this.definition.value);
					if (isArray(objectRaw)) {
						return null;
					} else {
						return objectRaw;
					}
				}
			} else {
				return null;
			}
		},
		entityValueObjectRaw() {
			if (
				this.entity &&
				this.definition.type === 'object' &&
				this.definition.type !== 'extendedParameters'
			) {
				if (this.definition.value.includes('.') || this.definition.multiple) {
					return get(this.entity, this.definition.value);
				} else {
					if (this.entity.item) {
						return this.entity.item;
					} else {
						return this.entity;
					}
				}
			} else {
				return null;
			}
		},
		entityReferenceSubResourceParentKey() {
			if (this.definition.subResourceParentKey) {
				return get(this.entity, this.definition.subResourceParentKey);
			} else {
				return null;
			}
		},
		entityChangeRequestId() {
			return get(this.entity, 'changeRequestId');
		},
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValueText: 'getDictionaryListValueText',
		}),
		...mapGetters('applicationState', {
			getTextMaxLength: 'getTextMaxLength',
		}),
	},
	methods: {
		getRawObjectNameByNameKey(object, nameKey) {
			return get(object, nameKey);
		},
		openJsonDialog() {
			this.jsonDialog = true;
		},
		closeJsonDialog() {
			this.jsonDialog = false;
		},
		closeTextDialog() {
			this.textDialogView = false;
		},
		getValue(entityValue) {
			if (typeof entityValue === 'string' && entityValue?.trim().length === 0) entityValue = '-';
			return entityValue;
		},
	},
};
</script>

<style scoped>
.tag-chip {
	background-color: #edf1f5 !important;
	margin: 1px !important;
	padding: 7px 7px !important;
}

.tag-chip::before {
	background-color: #edf1f5 !important;
}

.text-truncate {
	display: block;
}

.chip-text-color {
	color: #0068ff !important;
	text-decoration: none !important;
}

.delete-chip {
	text-decoration: line-through;
}
</style>
