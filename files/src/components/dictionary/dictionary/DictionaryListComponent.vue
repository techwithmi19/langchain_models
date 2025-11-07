<template>
	<v-card elevation="1" class="pa-3">
		<entity-data-table
			:entities="computedRecords"
			entity-headers-name="headersDictionary"
			:auto-inject-common-fields="false"
			:auto-inject-actions="true"
			:search="search"
			:item-no-delete="true"
			:non-version-actions="true"
			@initEditingOfEntity="initEditingOfEntity"
			@refreshDataTableData="refreshDictionaries"
			@searchInput="handleSearchInput"
		>
			<template v-slot:tableHeader>
				<entity-secure-button
					action="create"
					:permission-type="enums.PERMISSIONS.DICTIONARY"
					color="primary"
					:label="$t('app.label.NEW_DICTIONARY_RECORD')"
					@click="initCreationOfEntity"
				/>
				<v-spacer />
				<v-autocomplete
					v-model="selectedDictionaryType"
					:items="computedDictionaryTypes"
					:label="$t('app.label.DICTIONARY_TYPE')"
					class="mr-2"
					item-value="value"
					item-text="text"
					clearable
					filled
					rounded
					dense
					hide-details
					single-line
					:append-icon="globalIcons.joystick.down"
				>
					<template v-slot:prepend-inner>
						<v-btn small icon @click="changeSortType">
							<v-icon small>{{ computedSortIcon }}</v-icon>
						</v-btn>
					</template>
				</v-autocomplete>
			</template>
		</entity-data-table>

		<entity-dialog
			v-model="dialog"
			:width="600"
			:title="computedDialogTitle"
			@close="discardCreateEditOfEntity"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="!deleteForm"
					details-fields-name="formDictionary"
					:action-override="action"
					:input-entity="tempEntity"
					actions-no-disable
					:permission-type="enums.PERMISSIONS.DICTIONARY"
					@actionDiscardCreateEditEntity="discardCreateEditOfEntity"
					@entityCreationDelegate="entityCreationDelegate"
					@entityCreated="discardCreateEditOfEntity"
					@entitySavingDelegate="entitySavingDelegate"
					@entity-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>
	</v-card>
</template>

<script>
import { mapState } from 'vuex';
import EntityDataTable from '../../commons/EntityDataTable';
import EntityForm from '../../commons/EntityForm';
import EntitySecureButton from '../../commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import icons from '@/utils/mixins/icons/icons-configuration';

export default {
	name: 'DictionaryListComponent',
	components: {
		EntityDialog,
		EntitySecureButton,
		EntityForm,
		EntityDataTable,
	},
	mixins: [icons],
	data() {
		return {
			headers: [
				{
					value: '',
					text: '',
				},
			],
			search: '',
			selectedDictionaryType: null,
			dialog: false,
			deleteForm: true,
			action: 'create',
			tempEntity: null,
			sortType: 'asc',
		};
	},
	computed: {
		computedRecords() {
			let result = [];
			Object.keys(this.dictionary)
				.filter((dictionary) => {
					if (this.selectedDictionaryType) {
						return dictionary === this.selectedDictionaryType;
					}
					return true;
				})
				.forEach((dictionary) => {
					result.push(...this.dictionary[dictionary]);
				});

			return result;
		},
		computedDictionaryTypes() {
			let dictionaryTypes = Object.keys(this.dictionary).sort();
			if (this.sortType === 'desc') {
				return dictionaryTypes.reverse();
			} else {
				return dictionaryTypes;
			}
		},
		...mapState('dictionary', {
			dictionary: 'lists',
		}),
		computedSortIcon() {
			if (this.sortType === 'desc') {
				return this.globalIcons.sort.sortAlphabetical.desc;
			} else {
				return this.globalIcons.sort.sortAlphabetical.asc;
			}
		},
		computedDialogTitle() {
			let action = this.$t(`app.label.${this.action === 'create' ? 'NEW_ACTION' : 'EDIT_ACTION'}`);
			return `${action} ${this.$t('app.label.DICTIONARY_RECORD')}`;
		},
	},
	methods: {
		initCreationOfEntity() {
			this.dialog = true;
			this.deleteForm = false;
		},
		entityCreationDelegate(value) {
			this.$store
				.dispatch('dictionary/createDictionaryRecord', {
					type: value['dictionaryType'],
					value: value,
				})
				.then((_) => {
					this.discardCreateEditOfEntity();
				});
		},
		initEditingOfEntity(value) {
			this.action = 'edit';
			this.tempEntity = Object.assign({}, value);
			this.dialog = true;
			this.deleteForm = false;
		},
		entitySavingDelegate(value) {
			delete value['createdTimestamp'];
			delete value['uniqueId'];
			delete value['disabled'];
			delete value['text'];
			delete value['value'];
			this.$store
				.dispatch('dictionary/updateDictionaryRecord', {
					type: value['dictionaryType'],
					id: value['dictionaryValue'],
					value: value,
				})
				.then((_) => {
					this.discardCreateEditOfEntity();
				});
		},
		discardCreateEditOfEntity() {
			this.action = 'create';
			this.tempEntity = null;
			this.dialog = false;
			this.deleteForm = true;
		},
		refreshDictionaries() {
			this.$store.dispatch('dictionary/fetchDictionaries');
		},
		changeSortType() {
			if (this.sortType === 'asc') {
				this.sortType = 'desc';
			} else if (this.sortType === 'desc') {
				this.sortType = 'asc';
			}
		},
		handleSearchInput(event) {
			this.search = event;
		},
	},
};
</script>

<style scoped></style>
