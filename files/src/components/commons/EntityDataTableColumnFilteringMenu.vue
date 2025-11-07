<template>
	<v-menu offset-y z-index="2000" nudge-bottom="5">
		<template v-slot:activator="{ on }">
			<entity-data-table-search-chip
				v-if="chip"
				:icon="globalIcons.table.settings"
				:action-on="on"
			/>
			<v-btn
				v-else
				small
				icon
				name="table-toggle-column-filtering"
				aria-label="table-toggle-column-filtering"
				:class="buttonClass"
				v-on="on"
			>
				<v-icon size="17" :color="iconColor" style="margin-top: -1px">
					{{ icon }}
				</v-icon>
			</v-btn>
		</template>

		<v-card>
			<v-text-field
				class="search-field"
				:value="search"
				:label="$t('app.label.FILTER_OPTIONS')"
				:placeholder="$t('app.label.FILTER_OPTIONS')"
				clearable
				hide-details
				filled
				rounded
				single-line
				dense
				:prepend-inner-icon="globalIcons.actions.search"
				@input="onInput"
				@click.stop="trackChange"
			/>
			<v-list dense color="white" max-height="500">
				<v-list-item
					v-for="[idx, hdr] of computedEntityHeaders.entries()"
					:key="`li_${hdr.value}_${idx}`"
					dense
					class="white"
				>
					<v-list-item-title>
						<v-checkbox
							:ref="`chk_${hdr.value}_${idx}`"
							v-model="hdr.display"
							:label="hdr.textPrefix ? `${hdr.textPrefix}/${hdr.text}` : hdr.text"
							color="primary"
							dense
							on-icon="mdi-eye"
							off-icon="mdi-eye-off"
							@click.stop="trackChange"
						/>
					</v-list-item-title>
				</v-list-item>
			</v-list>
		</v-card>
	</v-menu>
</template>

<script>
import { mapGetters } from 'vuex';
import Fuse from 'fuse.js';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';

export default {
	name: 'EntityDataTableColumnFilteringMenu',
	components: { EntityDataTableSearchChip },
	props: {
		entityHeadersName: {
			type: String,
		},
		entityHeaders: {
			type: Array,
			required: true,
		},
		icon: {
			type: String,
			default: 'mdi-table-column',
		},
		iconColor: {
			type: String,
			default: '',
		},
		buttonClass: {
			type: String,
		},
		chip: {
			type: Boolean,
			default: false,
		},
		fuseOptions: {
			type: Object,
		},
	},
	data() {
		return {
			search: '',
		};
	},
	computed: {
		computedEntityHeaders() {
			let result = [];
			let compHeaders = this.entityHeaders
				.filter((el) => {
					return el.type !== 'menu' || (el.value && el.value !== '' && el.text && el.text !== '');
				})
				.filter((el1) => el1.value !== '__ACTION__');
			compHeaders.forEach((el) => {
				if (el.textPrefix) el.textPrefix = this.getFieldName(el.textPrefix);
				el.text = this.getFieldName(el.text);
			});

			if (this.search.length && this.search !== '') {
				let fuse = new Fuse(compHeaders, { ...this.fuseOptions, keys: ['text'] });
				for (const el of fuse.search(this.search)) {
					result.push(el.item);
				}
				return result;
			}
			return compHeaders;
		},
		...mapGetters('applicationState', {
			getTableConfig: 'getTableConfig',
			getTableConfigs: 'getTableConfigs',
		}),
	},
	watch: {
		entityHeadersName: {
			handler(newValue, oldValue) {
				if (newValue) {
					if (this.getTableConfigs[newValue]) {
						for (let header of this.computedEntityHeaders) {
							let localHeaderConfig = this.getTableConfig(newValue, header.value);
							if (localHeaderConfig) {
								header.display = localHeaderConfig.display;
							}
						}
					}
				}
			},
			immediate: true,
		},
	},
	methods: {
		trackChange() {
			if (this.entityHeadersName) {
				this.$store
					.dispatch('applicationState/updateTableConfigs', {
						tableConfigName: `${this.entityHeadersName}`,
						headers: cloneDeep(this.computedEntityHeaders),
					})
					.catch((error) => {
						console.error(error);
					});
			}
		},
		getFieldName(fieldText) {
			return this.$t(`app.dynamic.fields.${fieldText}`);
		},
		onInput(event) {
			this.search = event;
			this.trackChange();
		},
	},
};
</script>

<style scoped>
.search-field {
	margin: 16px 12px 16px 12px;
}
</style>
