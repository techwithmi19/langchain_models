<template>
	<v-container fluid>
		<v-row>
			<v-col class="pa-0 ma-0">
				<entity-form
					ref="form"
					:details-fields-name="entityFormConfigName"
					:input-entity="generatedInputEntity"
					action-override="edit"
					bulk-editing-mode
					disable-controls
					@entity-updated-with-validators="updateBulkPatch"
				/>
			</v-col>
			<v-col>
				<template v-if="updating">
					{{ $t('app.label.LOADING') }}
				</template>
				<template v-else-if="bulkPatchResult">
					<v-row>
						<v-col>
							{{ $t('app.label.ENTITY') }}
						</v-col>
						<v-col>
							{{ $t('app.label.STATUS') }}
						</v-col>
					</v-row>
					<vue-perfect-scrollbar :settings="scrollSettings" :style="`max-height: 95%`">
						<v-row v-for="result of bulkPatchResult" :key="result.data.id" class="mt-2">
							<v-col>
								<entity-router-link :entity="result.data" />
							</v-col>
							<v-col>
								<v-chip v-if="result.status === 200" color="green" dark small>
									{{ $t('app.label.UPDATED') }}
								</v-chip>
								<template v-else>
									<v-tooltip bottom>
										<template v-slot:activator="{ on }">
											<v-chip color="red" dark small v-on="on">{{ `NOK: ${result.code}` }}</v-chip>
										</template>
										<span>
											{{ result.message }}
										</span>
									</v-tooltip>
								</template>
							</v-col>
						</v-row>
					</vue-perfect-scrollbar>
				</template>
			</v-col>
		</v-row>
		<v-row>
			<v-col class="pa-2 ma-0 d-flex flex-row">
				<entity-secure-button
					:label="$t('app.label.APPLY')"
					color="primary"
					content-class="mr-2"
					:permission-type="permissionType"
					action="update"
					@click="apply"
				/>
				<secondary-button @click="$emit('closeBulkEditingMode')">
					{{ $t('app.label.CLOSE') }}
				</secondary-button>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import cloneDeep from 'lodash-es/cloneDeep';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import set from 'lodash-es/set';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'EntityListBulkEditor',
	components: {
		SecondaryButton,
		EntityRouterLink,
		EntitySecureButton,
		EntityForm,
		VuePerfectScrollbar,
	},
	props: {
		entities: {
			type: Array,
		},
		entityFormConfigName: {
			type: String,
		},
		entityRepositoryName: {
			type: String,
		},
		permissionType: {
			type: String,
		},
		parentEntityId: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		parentEntityChangeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			bulkPatch: {},
			updating: false,
			fields: [],
			bulkPatchResult: [],
			scrollSettings: {
				suppressScrollX: true,
			},
			generatedInputEntity: {},
		};
	},
	computed: {},
	mounted() {
		this.generatedInputEntity = {};
		let formConfig = ConfigurationFactory.get(this.entityFormConfigName, 'ui');
		for (let row of formConfig.formRows) {
			for (let col of row.formRowCols) {
				for (let field of col.formFields) {
					if (field['bulkEdit'] === true) {
						this.fields.push(field);
						if (field.defaultValue) {
							set(this.generatedInputEntity, field.value, field.defaultValue);
						}
					}
				}
			}
		}
		this.bulkPatch = cloneDeep(this.generatedInputEntity);
	},
	methods: {
		apply() {
			this.updating = true;
			this.bulkPatchResult = cloneDeep([]);

			for (let [idx, entity] of this.entities.entries()) {
				RepositoryFactory.get(this.entityRepositoryName)
					.updateWithOpts({
						payload: this.bulkPatch,
						id: entity.id,
						parentId: this.parentEntityId,
					})
					.then((response) => {
						this.bulkPatchResult.push({
							...response,
							index: idx,
							originalEntity: entity,
						});
						this.$emit('updateBulkEditingMode');
					})
					.catch((error) => {
						this.bulkPatchResult.push({
							data: entity,
							index: idx,
							originalEntity: entity,
							...error,
						});
					})
					.finally((_) => {
						this.updating = false;
					});
			}
		},
		updateBulkPatch(event) {
			this.bulkPatch = event.entity;
			this.$emit('bulk-edit-updated');
		},
	},
};
</script>

<style scoped></style>
